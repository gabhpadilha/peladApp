import { BALL_MASS, BALL_RADIUS, GRAVITY } from "../constants";
import { clamp, copyVec, lengthOf, vec, type Vec } from "../math";

export interface Knuckle {
  strength: number;
  frequency: number;
  phaseX: number;
  phaseY: number;
}

export interface BallState {
  position: Vec;
  velocity: Vec;
  /** Giro em rad/s. */
  spin: Vec;
  /** Bola chapada, quase sem giro: balança no ar. */
  knuckle: Knuckle | null;
  time: number;
}

export interface BallTuning {
  /** Multiplicador do arrasto do ar (1 = medido em túnel de vento). */
  ballDrag: number;
  /** Multiplicador do efeito Magnus (curva). */
  magnusStrength: number;
}

export const DEFAULT_BALL_TUNING: BallTuning = { ballDrag: 1, magnusStrength: 1 };

const AIR_DENSITY = 1.2;
const AREA = Math.PI * BALL_RADIUS * BALL_RADIUS;
const AIR_FACTOR = (0.5 * AIR_DENSITY * AREA) / BALL_MASS;
const BUOYANCY = (AIR_DENSITY * (4 / 3) * Math.PI * BALL_RADIUS ** 3) / BALL_MASS;
const ROLLING_FRICTION = 0.9;
/** Bola oca: momento de inércia ⅔ m r². */
const SPIN_COUPLING = 1.5 / BALL_RADIUS;

/** Arrasto que cai acima de ~55 km/h (Asai, Goff, Carré): a bola forte segura a velocidade. */
const dragCoefficient = (speed: number): number => 0.2 + 0.25 / (1 + Math.exp((speed - 14.5) / 1.3));

export function createBall(): BallState {
  return { position: vec(0, BALL_RADIUS, 0), velocity: vec(), spin: vec(), knuckle: null, time: 0 };
}

export function cloneBall(ball: BallState): BallState {
  return {
    position: { ...copyVec(vec(), ball.position) },
    velocity: { ...copyVec(vec(), ball.velocity) },
    spin: { ...copyVec(vec(), ball.spin) },
    knuckle: ball.knuckle,
    time: ball.time,
  };
}

/**
 * Anda a bola um passo (Euler semi-implícito): gravidade, empuxo, arrasto, Magnus (ω × v) e freio do giro pelo ar.
 * Devolve a velocidade do impacto com o chão, ou 0.
 */
export function stepBall(ball: BallState, delta: number, tuning: BallTuning): number {
  const { position: p, velocity: v, spin: w } = ball;
  const speed = lengthOf(v);
  const drag = AIR_FACTOR * dragCoefficient(speed) * speed * tuning.ballDrag;
  let ax = -drag * v.x;
  let ay = -GRAVITY * (1 - BUOYANCY) - drag * v.y;
  let az = -drag * v.z;

  const spinRate = lengthOf(w);
  if (spinRate > 1e-3 && speed > 0.5) {
    const lift = Math.min(0.35, (1.1 * BALL_RADIUS * spinRate) / speed) * tuning.magnusStrength;
    const cx = w.y * v.z - w.z * v.y;
    const cy = w.z * v.x - w.x * v.z;
    const cz = w.x * v.y - w.y * v.x;
    const norm = Math.hypot(cx, cy, cz);
    if (norm > 1e-6) {
      const force = (AIR_FACTOR * lift * speed * speed) / norm;
      ax += cx * force;
      ay += cy * force;
      az += cz * force;
    }
  }
  if (ball.knuckle && speed > 16) {
    const k = ball.knuckle;
    const scale = (speed / 30) ** 2;
    ax += k.strength * scale * Math.sin(k.frequency * ball.time + k.phaseX);
    ay += k.strength * 0.6 * scale * Math.sin(k.frequency * 1.37 * ball.time + k.phaseY);
  }

  v.x += ax * delta;
  v.y += ay * delta;
  v.z += az * delta;
  p.x += v.x * delta;
  p.y += v.y * delta;
  p.z += v.z * delta;
  const spinKeep = Math.exp(-0.012 * speed * delta);
  w.x *= spinKeep;
  w.y *= spinKeep;
  w.z *= spinKeep;
  ball.time += delta;
  return p.y < BALL_RADIUS ? hitGround(ball, delta) : 0;
}

/** Quique com perda de energia e atrito na grama: desliza, pega giro e depois rola até parar. */
function hitGround(ball: BallState, delta: number): number {
  const { position: p, velocity: v, spin: w } = ball;
  p.y = BALL_RADIUS;
  if (v.y < -0.6) {
    const impact = -v.y;
    const restitution = clamp(0.72 - 0.018 * impact, 0.45, 0.72);
    const slipX = v.x + w.z * BALL_RADIUS;
    const slipZ = v.z - w.x * BALL_RADIUS;
    const slip = Math.hypot(slipX, slipZ);
    v.y = impact * restitution;
    if (slip > 1e-4) {
      const change = Math.min(0.55 * (1 + restitution) * impact, 0.4 * slip);
      const ux = slipX / slip;
      const uz = slipZ / slip;
      v.x -= ux * change;
      v.z -= uz * change;
      w.z -= ux * change * SPIN_COUPLING;
      w.x += uz * change * SPIN_COUPLING;
    }
    return impact;
  }
  v.y = 0;
  const ground = Math.hypot(v.x, v.z);
  if (ground > 0) {
    const keep = Math.max(0, ground - ROLLING_FRICTION * delta) / ground;
    v.x *= keep;
    v.z *= keep;
  }
  w.x = v.z / BALL_RADIUS;
  w.y *= Math.exp(-3 * delta);
  w.z = -v.x / BALL_RADIUS;
  return 0;
}

export interface Capsule {
  a: Vec;
  b: Vec;
  radius: number;
  restitution: number;
}

/**
 * Bola contra cápsula (trave, travessão, barreira, corpo do goleiro), por impulso, com troca entre giro e velocidade.
 * Devolve a velocidade do impacto, 0 se só encostou e -1 se não encostou.
 */
export function collideCapsule(ball: BallState, capsule: Capsule, surfaceX = 0, surfaceY = 0): number {
  const { position: p, velocity: v, spin: w } = ball;
  const { a, b } = capsule;
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const abz = b.z - a.z;
  const lengthSq = abx * abx + aby * aby + abz * abz;
  const t = lengthSq
    ? clamp(((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / lengthSq, 0, 1)
    : 0;
  const qx = a.x + abx * t;
  const qy = a.y + aby * t;
  const qz = a.z + abz * t;
  let nx = p.x - qx;
  let ny = p.y - qy;
  let nz = p.z - qz;
  const distance = Math.hypot(nx, ny, nz);
  const reach = BALL_RADIUS + capsule.radius;
  if (distance >= reach) return -1;
  if (distance < 1e-6) {
    nx = 0;
    ny = 0;
    nz = 1;
  } else {
    nx /= distance;
    ny /= distance;
    nz /= distance;
  }
  p.x = qx + nx * reach;
  p.y = qy + ny * reach;
  p.z = qz + nz * reach;

  const rx = v.x - surfaceX;
  const ry = v.y - surfaceY;
  const rz = v.z;
  const normalSpeed = rx * nx + ry * ny + rz * nz;
  if (normalSpeed >= 0) return 0;
  const bounce = -(1 + capsule.restitution) * normalSpeed;
  v.x += nx * bounce;
  v.y += ny * bounce;
  v.z += nz * bounce;
  // escorregão no ponto de contato (v + ω × r, com r = -n·raio): vira giro e freia a bola
  const sx = rx - normalSpeed * nx - (w.y * nz - w.z * ny) * BALL_RADIUS;
  const sy = ry - normalSpeed * ny - (w.z * nx - w.x * nz) * BALL_RADIUS;
  const sz = rz - normalSpeed * nz - (w.x * ny - w.y * nx) * BALL_RADIUS;
  const slip = Math.hypot(sx, sy, sz);
  if (slip > 1e-4) {
    const change = Math.min(0.3 * bounce, 0.4 * slip);
    const tx = sx / slip;
    const ty = sy / slip;
    const tz = sz / slip;
    v.x -= tx * change;
    v.y -= ty * change;
    v.z -= tz * change;
    const gain = change * SPIN_COUPLING;
    w.x += (ny * tz - nz * ty) * gain;
    w.y += (nz * tx - nx * tz) * gain;
    w.z += (nx * ty - ny * tx) * gain;
  }
  return -normalSpeed;
}

/**
 * Depois do gol, a bola raspa na malha e na grama fofa do fundo: perde velocidade e descansa dentro do gol,
 * em vez de voltar rolando para o campo.
 */
export function slowInsideGoal(ball: BallState, delta: number): void {
  const { position: p, velocity: v } = ball;
  if (p.z > 0.4) return;
  const isRolling = p.y < BALL_RADIUS + 0.05;
  const towardField = v.z > 0 ? clamp((p.z + 1.9) / 1.1, 0, 1) : 0;
  v.x *= Math.exp(-(isRolling ? 1.6 : 0.5) * delta);
  v.z *= Math.exp(-((isRolling ? 1.6 : 0.5) + towardField * (isRolling ? 10 : 5)) * delta);
}
