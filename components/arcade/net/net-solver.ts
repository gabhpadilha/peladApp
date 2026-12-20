import { BALL_MASS, BALL_RADIUS, BAR_Y, GOAL_DEPTH, GRAVITY, POST_X } from "../constants";
import { clamp } from "../math";
import type { BallState } from "../physics/ball-physics";

/**
 * Rede do gol como tecido de fios (Verlet + PBD), em TypeScript puro, sem Three.js.
 *
 * - Os fios só puxam; o fundo e os lados têm folga, o teto quase nenhuma (para não fazer barriga).
 * - Presa nas traves, no travessão e nos dois cantos de trás. As cordas da borda cedem para fora do gol, e o miolo
 *   fica solto: é isso que abre o bolso e faz a rede ir e voltar como cama elástica.
 * - A bola entra no mesmo cálculo e encosta nos triângulos da malha (não só nos nós), por isso não atravessa.
 */
export interface NetTuning {
  /** Quanto cada fio corrige do próprio esticão por passinho (0 a 1). */
  netStiffness: number;
  /** O mesmo para a diagonal do quadrado: baixo, a malha deforma em losango. */
  netShearStiffness: number;
  /** Velocidade que sobra a cada passinho de 1/360 s. Menor: a rede para antes. */
  netDamping: number;
  /** Folga do fio no fundo e nos lados (0,03 = 3% mais comprido que o vão). */
  netSlack: number;
  /** Raio, em raios de bola, da área que a bola arrasta junto (cai em gaussiana). */
  netImpactRadius: number;
  /** Parte da velocidade de chegada que a rede devolve à bola. */
  netDepthBounce: number;
  /** Passinhos por passo fixo de 1/60 s. */
  netSubsteps: number;
}

export const DEFAULT_NET_TUNING: NetTuning = {
  netStiffness: 0.6,
  netShearStiffness: 0.04,
  netDamping: 0.99,
  netSlack: 0.025,
  netImpactRadius: 2.3,
  netDepthBounce: 0.15,
  netSubsteps: 6,
};

export interface NetPanel {
  columns: number;
  rows: number;
  ids: number[];
  point: (u: number, v: number) => [number, number, number];
}

const COLUMNS = 31;
const ROWS = 12;
const DEPTH_NODES = 9;
const NODE_MASS = 0.014;
const REFERENCE_STEP = 1 / 360;
const MAX_STRETCH = 1.28;
const NET_GRAVITY = 0.35 * GRAVITY;
const MAX_NODE_SPEED = 32;
/** Mola fraca de cada nó para a forma reta: dá o ritmo do vai e vem (rad/s ao quadrado). */
const MEMORY = 95;
const CONTACT_DISTANCE = BALL_RADIUS + 0.004;
const SLEEP_SPEED = 0.05;

type Anchor = { id: number; kx: number; ky: number; kz: number };

export class NetSolver {
  readonly panels: NetPanel[] = [];
  readonly count: number;
  readonly positions: Float32Array;
  /** Quanto o fio mais esticado de cada nó passou do tamanho normal (para o brilho de tensão). */
  readonly tension: Float32Array;
  /** Forma parada, com que a rede começa. */
  readonly settled: Float32Array;
  readonly threads: Uint32Array;
  tuning: NetTuning;
  isAwake = false;
  /** Maior afundamento atual, em metros. */
  depth = 0;

  private readonly previous: Float32Array;
  private readonly home: Float32Array;
  private readonly inverseMass: Float32Array;
  private readonly threadLength: Float32Array;
  private readonly threadSlack: Uint8Array;
  private readonly restLength: Float32Array;
  private readonly shears: Uint32Array;
  private readonly shearLength: Float32Array;
  private readonly triangles: Uint32Array;
  private readonly outward: Float32Array;
  private readonly nodeOutward: Float32Array;
  private readonly anchors: Anchor[] = [];
  private arrivalSpeed = 0;
  private quietTime = 0;
  private appliedSlack = Number.NaN;

  constructor(tuning: NetTuning = DEFAULT_NET_TUNING) {
    this.tuning = { ...tuning };
    const points: number[] = [];
    const index = new Map<string, number>();
    const nodeAt = (x: number, y: number, z: number): number => {
      const key = `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`;
      const known = index.get(key);
      if (known !== undefined) return known;
      const id = points.length / 3;
      index.set(key, id);
      points.push(x, y, z);
      return id;
    };
    const normals: [number, number, number][] = [];
    const addPanel = (columns: number, rows: number, normal: [number, number, number], point: NetPanel["point"]) => {
      const ids: number[] = [];
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < columns; i++) ids.push(nodeAt(...point(i / (columns - 1), j / (rows - 1))));
      }
      this.panels.push({ columns, rows, ids, point });
      normals.push(normal);
    };
    addPanel(COLUMNS, ROWS, [0, 0, -1], (u, v) => [-POST_X + u * 2 * POST_X, v * BAR_Y, -GOAL_DEPTH]);
    addPanel(COLUMNS, DEPTH_NODES, [0, 1, 0], (u, v) => [-POST_X + u * 2 * POST_X, BAR_Y, -v * GOAL_DEPTH]);
    addPanel(DEPTH_NODES, ROWS, [-1, 0, 0], (u, v) => [-POST_X, v * BAR_Y, -u * GOAL_DEPTH]);
    addPanel(DEPTH_NODES, ROWS, [1, 0, 0], (u, v) => [POST_X, v * BAR_Y, -u * GOAL_DEPTH]);

    this.count = points.length / 3;
    this.home = new Float32Array(points);
    this.positions = new Float32Array(points);
    this.previous = new Float32Array(points);
    this.settled = new Float32Array(points);
    this.tension = new Float32Array(this.count);
    this.inverseMass = new Float32Array(this.count).fill(1 / NODE_MASS);
    this.nodeOutward = new Float32Array(this.count * 3);

    const threads: number[] = [];
    const slackGroup: number[] = [];
    const shears: number[] = [];
    const triangles: number[] = [];
    const outward: number[] = [];
    const seen = new Set<string>();
    this.panels.forEach((panel, panelIndex) => {
      const { columns, rows, ids } = panel;
      const normal = normals[panelIndex];
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < columns; i++) {
          const a = ids[j * columns + i];
          for (let axis = 0; axis < 3; axis++) this.nodeOutward[a * 3 + axis] += normal[axis];
          const neighbours: [number, number][] = [[i + 1, j], [i, j + 1]];
          for (const [ni, nj] of neighbours) {
            if (ni >= columns || nj >= rows) continue;
            const b = ids[nj * columns + ni];
            const key = a < b ? `${a}:${b}` : `${b}:${a}`;
            if (seen.has(key)) continue;
            seen.add(key);
            threads.push(a, b);
            slackGroup.push(panelIndex === 1 ? 0 : 1);
          }
          if (i + 1 >= columns || j + 1 >= rows) continue;
          const b = ids[j * columns + i + 1];
          const c = ids[(j + 1) * columns + i];
          const d = ids[(j + 1) * columns + i + 1];
          shears.push(a, d, b, c);
          triangles.push(a, b, d, a, d, c);
          outward.push(...normal, ...normal);
        }
      }
    });
    for (let i = 0; i < this.count; i++) {
      const k = i * 3;
      const n = this.nodeOutward;
      const size = Math.hypot(n[k], n[k + 1], n[k + 2]) || 1;
      n[k] /= size;
      n[k + 1] /= size;
      n[k + 2] /= size;
    }
    this.threads = new Uint32Array(threads);
    this.threadSlack = new Uint8Array(slackGroup);
    this.restLength = this.measure(this.threads);
    this.threadLength = new Float32Array(this.restLength);
    this.shears = new Uint32Array(shears);
    this.shearLength = this.measure(this.shears);
    this.triangles = new Uint32Array(triangles);
    this.outward = new Float32Array(outward);
    this.setAnchors();
    this.settle();
  }

  /** Volta à forma parada. */
  reset(): void {
    if (this.appliedSlack !== this.tuning.netSlack) this.settle();
    this.positions.set(this.settled);
    this.previous.set(this.settled);
    this.tension.fill(0);
    this.isAwake = false;
    this.arrivalSpeed = 0;
    this.depth = 0;
  }

  /**
   * Anda um passinho. A bola já andou neste passinho; aqui a rede a segura.
   * `side` 1: a bola está dentro do gol; -1: está do lado de fora. Devolve se houve contato.
   */
  step(delta: number, ball: BallState | null, side: 1 | -1): boolean {
    const near = ball !== null && this.isNear(ball);
    if (near) {
      this.isAwake = true;
      this.quietTime = 0;
    }
    if (!this.isAwake) return false;
    const speed = this.integrate(delta, Math.pow(clamp(this.tuning.netDamping, 0.9, 0.9999), delta / REFERENCE_STEP));
    let isTouching = false;
    if (near) this.drag(ball, side, delta);
    this.solveThreads();
    if (near) isTouching = this.collide(ball, side, delta);
    this.solveShears();
    this.solveAnchors(delta);
    if (!near) {
      this.quietTime = speed < SLEEP_SPEED ? this.quietTime + delta : 0;
      if (this.quietTime > 0.25) this.isAwake = false;
    }
    return isTouching;
  }

  /** Recalcula a tensão de cada nó e o afundamento (uma vez por quadro, para o desenho). */
  measureShape(): void {
    const { positions: p, threads, threadLength, tension, settled } = this;
    for (let i = 0; i < this.count; i++) tension[i] *= 0.82;
    for (let c = 0; c < threadLength.length; c++) {
      const a = threads[c * 2];
      const b = threads[c * 2 + 1];
      const size = Math.hypot(p[b * 3] - p[a * 3], p[b * 3 + 1] - p[a * 3 + 1], p[b * 3 + 2] - p[a * 3 + 2]);
      const stretch = size / threadLength[c] - 1;
      if (stretch > tension[a]) tension[a] = stretch;
      if (stretch > tension[b]) tension[b] = stretch;
    }
    let depth = 0;
    for (let i = 0; i < this.count * 3; i += 3) {
      depth = Math.max(depth, Math.hypot(p[i] - settled[i], p[i + 1] - settled[i + 1], p[i + 2] - settled[i + 2]));
    }
    this.depth = depth;
  }

  private measure(pairs: Uint32Array): Float32Array {
    const h = this.home;
    const lengths = new Float32Array(pairs.length / 2);
    for (let c = 0; c < lengths.length; c++) {
      const a = pairs[c * 2] * 3;
      const b = pairs[c * 2 + 1] * 3;
      lengths[c] = Math.hypot(h[b] - h[a], h[b + 1] - h[a + 1], h[b + 2] - h[a + 2]);
    }
    return lengths;
  }

  private setAnchors(): void {
    const h = this.home;
    for (let i = 0; i < this.count; i++) {
      const x = h[i * 3];
      const y = h[i * 3 + 1];
      const z = h[i * 3 + 2];
      const isFront = z > -0.01;
      const isBack = z < -GOAL_DEPTH + 0.01;
      const isTop = y > BAR_Y - 0.01;
      const isBottom = y < 0.01;
      const isSide = Math.abs(Math.abs(x) - POST_X) < 0.01;
      if (isFront || (isBack && isSide && (isTop || isBottom))) {
        this.inverseMass[i] = 0;
        continue;
      }
      // rigidez (N/m) em cada eixo: as cordas da borda seguram a altura e cedem para fora do gol
      if (isBack && isTop) this.anchors.push({ id: i, kx: 900, ky: 2600, kz: 90 });
      else if (isBack && isSide) this.anchors.push({ id: i, kx: 260, ky: 900, kz: 260 });
      else if (isTop && isSide) this.anchors.push({ id: i, kx: 500, ky: 2200, kz: 900 });
      else if (isBottom && isBack) this.anchors.push({ id: i, kx: 1500, ky: 6000, kz: 420 });
      else if (isBottom) this.anchors.push({ id: i, kx: 420, ky: 6000, kz: 1500 });
    }
  }

  /** Deixa a rede cair e assentar uma vez, com muito freio, para começar parada de verdade. */
  private settle(): void {
    const slack = this.tuning.netSlack;
    this.appliedSlack = slack;
    for (let c = 0; c < this.threadLength.length; c++) {
      this.threadLength[c] = this.restLength[c] * (1 + (this.threadSlack[c] ? slack : 0.002));
    }
    this.positions.set(this.home);
    this.previous.set(this.home);
    for (let s = 0; s < 900; s++) {
      this.integrate(REFERENCE_STEP, 0.94);
      this.solveThreads();
      this.solveShears();
      this.solveAnchors(REFERENCE_STEP);
    }
    this.settled.set(this.positions);
    this.previous.set(this.positions);
  }

  private isNear(ball: BallState): boolean {
    const p = ball.position;
    return p.z < 0.4 && p.z > -GOAL_DEPTH - 1.5 && Math.abs(p.x) < POST_X + 1.2 && p.y < BAR_Y + 1;
  }

  private integrate(delta: number, keep: number): number {
    const { positions: p, previous: q, home: h, inverseMass } = this;
    const gravity = -NET_GRAVITY * delta * delta;
    const memory = MEMORY * delta * delta;
    const limit = MAX_NODE_SPEED * delta;
    let fastest = 0;
    for (let i = 0; i < this.count; i++) {
      if (!inverseMass[i]) continue;
      const k = i * 3;
      let vx = (p[k] - q[k]) * keep;
      let vy = (p[k + 1] - q[k + 1]) * keep;
      let vz = (p[k + 2] - q[k + 2]) * keep;
      const size = Math.hypot(vx, vy, vz);
      if (size > limit) {
        const cut = limit / size;
        vx *= cut;
        vy *= cut;
        vz *= cut;
      }
      if (size > fastest) fastest = size;
      q[k] = p[k];
      q[k + 1] = p[k + 1];
      q[k + 2] = p[k + 2];
      p[k] += vx + (h[k] - p[k]) * memory;
      p[k + 1] += vy + (h[k + 1] - p[k + 1]) * memory + gravity;
      p[k + 2] += vz + (h[k + 2] - p[k + 2]) * memory;
    }
    return fastest / delta;
  }

  private solveThreads(): void {
    const { positions: p, inverseMass, threads, threadLength } = this;
    const stiffness = clamp(this.tuning.netStiffness, 0.02, 1);
    const total = threadLength.length;
    // ida e volta: a onda corre igual para os dois lados
    for (let pass = 0; pass < 2; pass++) {
      for (let n = 0; n < total; n++) {
        const c = pass ? total - 1 - n : n;
        const ia = threads[c * 2];
        const ib = threads[c * 2 + 1];
        const weight = inverseMass[ia] + inverseMass[ib];
        if (!weight) continue;
        const a = ia * 3;
        const b = ib * 3;
        const dx = p[b] - p[a];
        const dy = p[b + 1] - p[a + 1];
        const dz = p[b + 2] - p[a + 2];
        const size = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const rest = threadLength[c];
        if (size <= rest) continue;
        const limit = rest * MAX_STRETCH;
        const correction = size > limit ? size - limit + (limit - rest) * stiffness : (size - rest) * stiffness;
        const scale = correction / (size * weight);
        const wa = inverseMass[ia] * scale;
        const wb = inverseMass[ib] * scale;
        p[a] += dx * wa;
        p[a + 1] += dy * wa;
        p[a + 2] += dz * wa;
        p[b] -= dx * wb;
        p[b + 1] -= dy * wb;
        p[b + 2] -= dz * wb;
      }
    }
  }

  private solveShears(): void {
    const { positions: p, inverseMass, shears, shearLength } = this;
    const stiffness = clamp(this.tuning.netShearStiffness, 0, 1);
    if (!stiffness) return;
    for (let c = 0; c < shearLength.length; c++) {
      const ia = shears[c * 2];
      const ib = shears[c * 2 + 1];
      const weight = inverseMass[ia] + inverseMass[ib];
      if (!weight) continue;
      const a = ia * 3;
      const b = ib * 3;
      const dx = p[b] - p[a];
      const dy = p[b + 1] - p[a + 1];
      const dz = p[b + 2] - p[a + 2];
      const size = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
      const scale = ((size - shearLength[c]) * stiffness) / (size * weight);
      const wa = inverseMass[ia] * scale;
      const wb = inverseMass[ib] * scale;
      p[a] += dx * wa;
      p[a + 1] += dy * wa;
      p[a + 2] += dz * wa;
      p[b] -= dx * wb;
      p[b + 1] -= dy * wb;
      p[b + 2] -= dz * wb;
    }
  }

  private solveAnchors(delta: number): void {
    const { positions: p, home: h } = this;
    const inertia = NODE_MASS / (delta * delta);
    for (const anchor of this.anchors) {
      const k = anchor.id * 3;
      p[k] += (h[k] - p[k]) * (anchor.kx / (anchor.kx + inertia));
      p[k + 1] += (h[k + 1] - p[k + 1]) * (anchor.ky / (anchor.ky + inertia));
      p[k + 2] += (h[k + 2] - p[k + 2]) * (anchor.kz / (anchor.kz + inertia));
    }
    for (let k = 1; k < p.length; k += 3) if (p[k] < 0.004) p[k] = 0.004;
  }

  /** A bola arrasta os nós em volta dela (gaussiana): o bolso nasce largo e redondo, não em ponta. */
  private drag(ball: BallState, side: number, delta: number): void {
    const { positions: p, previous: q, inverseMass, nodeOutward: n } = this;
    const b = ball.position;
    const v = ball.velocity;
    const radius = Math.max(1.2, this.tuning.netImpactRadius) * BALL_RADIUS;
    const reach = radius * 2;
    for (let i = 0; i < this.count; i++) {
      if (!inverseMass[i]) continue;
      const k = i * 3;
      const dx = p[k] - b.x;
      const dy = p[k + 1] - b.y;
      const dz = p[k + 2] - b.z;
      if (Math.abs(dx) > reach || Math.abs(dy) > reach || Math.abs(dz) > reach) continue;
      const nx = n[k] * side;
      const ny = n[k + 1] * side;
      const nz = n[k + 2] * side;
      const ahead = dx * nx + dy * ny + dz * nz;
      if (ahead > CONTACT_DISTANCE * 1.15) continue; // a bola ainda não encostou nesta parte
      const across = dx * dx + dy * dy + dz * dz - ahead * ahead;
      const share = Math.exp(-across / (radius * radius)) * 0.4;
      const ballSpeed = v.x * nx + v.y * ny + v.z * nz;
      const nodeSpeed = ((p[k] - q[k]) * nx + (p[k + 1] - q[k + 1]) * ny + (p[k + 2] - q[k + 2]) * nz) / delta;
      const gain = (ballSpeed - nodeSpeed) * share;
      if (gain <= 0) continue;
      p[k] += nx * gain * delta;
      p[k + 1] += ny * gain * delta;
      p[k + 2] += nz * gain * delta;
      const loss = (gain * NODE_MASS) / BALL_MASS;
      v.x -= nx * loss;
      v.y -= ny * loss;
      v.z -= nz * loss;
    }
  }

  private readonly bary = new Float32Array(3);

  /** Bola contra os triângulos da malha: um empurra o outro, na proporção das massas. */
  private collide(ball: BallState, side: number, delta: number): boolean {
    const { positions: p, previous: q, inverseMass, triangles, outward, bary } = this;
    const b = ball.position;
    const v = ball.velocity;
    const ballWeight = 1 / BALL_MASS;
    const incoming = Math.hypot(v.x, v.y, v.z);
    let touched = false;
    for (let t = 0; t < triangles.length; t += 3) {
      const ia = triangles[t];
      const ib = triangles[t + 1];
      const ic = triangles[t + 2];
      const a = ia * 3;
      if (Math.abs(p[a] - b.x) > 0.75 || Math.abs(p[a + 1] - b.y) > 0.75 || Math.abs(p[a + 2] - b.z) > 0.75) continue;
      const d = ib * 3;
      const e = ic * 3;
      const ux = p[d] - p[a];
      const uy = p[d + 1] - p[a + 1];
      const uz = p[d + 2] - p[a + 2];
      const wx = p[e] - p[a];
      const wy = p[e + 1] - p[a + 1];
      const wz = p[e + 2] - p[a + 2];
      let nx = uy * wz - uz * wy;
      let ny = uz * wx - ux * wz;
      let nz = ux * wy - uy * wx;
      const area = Math.hypot(nx, ny, nz);
      if (area < 1e-9) continue;
      const facing = nx * outward[t] + ny * outward[t + 1] + nz * outward[t + 2];
      // normal virada para onde a bola tem de ficar
      const flip = (facing < 0 ? 1 : -1) * side / area;
      nx *= flip;
      ny *= flip;
      nz *= flip;
      closestPoint(b.x, b.y, b.z, p, a, d, e, bary);
      const [w0, w1, w2] = bary;
      const dx = b.x - (w0 * p[a] + w1 * p[d] + w2 * p[e]);
      const dy = b.y - (w0 * p[a + 1] + w1 * p[d + 1] + w2 * p[e + 1]);
      const dz = b.z - (w0 * p[a + 2] + w1 * p[d + 2] + w2 * p[e + 2]);
      const distance = Math.hypot(dx, dy, dz);
      const signed = dx * nx + dy * ny + dz * nz;
      let depth: number;
      if (signed >= 0) {
        if (distance >= CONTACT_DISTANCE) continue;
        if (distance > 1e-7) {
          nx = dx / distance;
          ny = dy / distance;
          nz = dz / distance;
        }
        depth = CONTACT_DISTANCE - distance;
      } else {
        // passou do triângulo neste passinho: volta para o lado certo
        if (w0 < 1e-4 || w1 < 1e-4 || w2 < 1e-4 || signed < -0.3) continue;
        depth = CONTACT_DISTANCE - signed;
      }
      const ma = inverseMass[ia] * w0;
      const mb = inverseMass[ib] * w1;
      const mc = inverseMass[ic] * w2;
      const push = depth / (ballWeight + ma * w0 + mb * w1 + mc * w2);
      const ballPush = push * ballWeight;
      b.x += nx * ballPush;
      b.y += ny * ballPush;
      b.z += nz * ballPush;
      p[a] -= nx * push * ma;
      p[a + 1] -= ny * push * ma;
      p[a + 2] -= nz * push * ma;
      p[d] -= nx * push * mb;
      p[d + 1] -= ny * push * mb;
      p[d + 2] -= nz * push * mb;
      p[e] -= nx * push * mc;
      p[e + 1] -= ny * push * mc;
      p[e + 2] -= nz * push * mc;

      if (!touched && this.arrivalSpeed < incoming) this.arrivalSpeed = incoming;
      touched = true;
      // freia a bola pelo empurrão; a volta é limitada à parte que a rede devolve
      const meshSpeed =
        ((w0 * (p[a] - q[a]) + w1 * (p[d] - q[d]) + w2 * (p[e] - q[e])) * nx +
          (w0 * (p[a + 1] - q[a + 1]) + w1 * (p[d + 1] - q[d + 1]) + w2 * (p[e + 1] - q[e + 1])) * ny +
          (w0 * (p[a + 2] - q[a + 2]) + w1 * (p[d + 2] - q[d + 2]) + w2 * (p[e + 2] - q[e + 2])) * nz) /
        delta;
      const before = v.x * nx + v.y * ny + v.z * nz;
      const cap = clamp(meshSpeed, 0, this.arrivalSpeed * this.tuning.netDepthBounce);
      const after = Math.max(before, Math.min(before + ballPush / delta, cap));
      const change = after - before;
      v.x += nx * change;
      v.y += ny * change;
      v.z += nz * change;
      // atrito: a malha segura a bola de lado, e as duas descem juntas
      const grip = Math.min(0.12, Math.abs(change) * 0.02);
      const normal = v.x * nx + v.y * ny + v.z * nz;
      v.x -= (v.x - normal * nx) * grip;
      v.y -= (v.y - normal * ny) * grip;
      v.z -= (v.z - normal * nz) * grip;
    }
    return touched;
  }
}

/** Ponto do triângulo mais perto de um ponto, em coordenadas baricêntricas (Ericson, Real-Time Collision Detection). */
function closestPoint(
  px: number,
  py: number,
  pz: number,
  p: Float32Array,
  a: number,
  b: number,
  c: number,
  out: Float32Array,
): void {
  const abx = p[b] - p[a];
  const aby = p[b + 1] - p[a + 1];
  const abz = p[b + 2] - p[a + 2];
  const acx = p[c] - p[a];
  const acy = p[c + 1] - p[a + 1];
  const acz = p[c + 2] - p[a + 2];
  const apx = px - p[a];
  const apy = py - p[a + 1];
  const apz = pz - p[a + 2];
  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  const set = (x: number, y: number, z: number) => {
    out[0] = x;
    out[1] = y;
    out[2] = z;
  };
  if (d1 <= 0 && d2 <= 0) return set(1, 0, 0);
  const bpx = px - p[b];
  const bpy = py - p[b + 1];
  const bpz = pz - p[b + 2];
  const d3 = abx * bpx + aby * bpy + abz * bpz;
  const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) return set(0, 1, 0);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const t = d1 / (d1 - d3);
    return set(1 - t, t, 0);
  }
  const cpx = px - p[c];
  const cpy = py - p[c + 1];
  const cpz = pz - p[c + 2];
  const d5 = abx * cpx + aby * cpy + abz * cpz;
  const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) return set(0, 0, 1);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const t = d2 / (d2 - d6);
    return set(1 - t, 0, t);
  }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const t = (d4 - d3) / (d4 - d3 + (d5 - d6));
    return set(0, 1 - t, t);
  }
  const inverse = 1 / (va + vb + vc);
  set(1 - (vb + vc) * inverse, vb * inverse, vc * inverse);
}
