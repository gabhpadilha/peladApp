// Física do chute do Cancha Arcade: a mesma no jogo (navegador) e no servidor do app (Node), para o servidor calcular cada
// cobrança a partir dos toques do jogador e o celular só animar. Sem Three.js: os vetores daqui têm os mesmos nomes de método
// do THREE.Vector3 (x, y, z, clone, copy, set, length, lengthSq, addScaledVector, multiplyScalar), então as funções aceitam os dois.
// Mudou algo aqui? O jogo e o servidor mudam juntos.

export class Vec {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  clone() { return new Vec(this.x, this.y, this.z); }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  setY(y) { this.y = y; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  lengthSq() { return this.x * this.x + this.y * this.y + this.z * this.z; }
  addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  normalize() { const l = this.length() || 1; return this.multiplyScalar(1 / l); }
}

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const tri = x => 1 - Math.abs((x % 2) - 1);

// ---------- Medidas do futebol de campo ----------
export const R = 0.125, R_AR = 0.11, M = 0.43, G = 9.81; // bola 14% maior que a oficial (22 cm) para ler bem no celular; o ar usa o tamanho oficial
export const HW = 3.66, GH = 2.44;                       // gol 7,32 x 2,44 m
export const DT = 1 / 360, KZ = 0.3;                     // passo da física e linha do goleiro
export const WALL_GAP = 0.54;                             // barreira: distância entre os centros dos jogadores
export const SPOTS_FALTA = [[-5.5, 21], [4.5, 19.5], [0.8, 24], [-9, 18.5], [7.5, 23]];
export const PENALTY_SPOT = [0, 11];

// Força do ar medida em túnel de vento para bolas de futebol (Asai, Goff, Hong e Carré):
// - arrasto: Cd ~0,45 devagar e cai para ~0,2 acima de ~55 km/h ("crise do arrasto"; a bola forte segura a velocidade)
// - curva (Magnus): Cl cresce com o giro em relação à velocidade (S = R·ω/v), até ~0,35
// - chapada (quase sem giro): força lateral que muda de lado 1 a 3 vezes por segundo
const RHO = 1.2, AREA = Math.PI * R_AR * R_AR, AK = 0.5 * RHO * AREA / M;
const cdOf = v => 0.2 + 0.25 / (1 + Math.exp((v - 14.5) / 1.3));
export function ballForces(s, dt, knuckle = true) {
  const v = s.v, sp = v.length(), w = s.w;
  const kd = AK * cdOf(sp) * sp;
  let ax = -kd * v.x, ay = -G - kd * v.y, az = -kd * v.z;
  const wl = w.length();
  if (wl > 1e-3 && sp > 0.5) {
    const S = R * wl / sp, cl = Math.min(0.35, 1.1 * S);
    // direção ω × v, com força ½ρA·Cl·v²
    let cx = w.y * v.z - w.z * v.y, cy = w.z * v.x - w.x * v.z, cz = w.x * v.y - w.y * v.x;
    const cn = Math.hypot(cx, cy, cz);
    if (cn > 1e-6) { const f = AK * cl * sp * sp / cn; ax += cx * f; ay += cy * f; az += cz * f; }
  }
  if (knuckle && s.knuck && sp > 16) { // bola chapada: balança no ar, mais forte e mais rápido quanto mais veloz
    const k = s.knuck, t = s.t, sc = (sp / 30) * (sp / 30);
    ax += k.a * sc * Math.sin(k.f * t + k.p); ay += k.a * 0.6 * sc * Math.sin(k.f * 1.37 * t + k.q);
  }
  v.x += ax * dt; v.y += ay * dt; v.z += az * dt;
  s.p.addScaledVector(v, dt);
  w.multiplyScalar(Math.exp(-0.012 * sp * dt)); // o ar freia o giro aos poucos
  s.t += dt;
  if (s.p.y < R) return ground(s, dt);
  return 0;
}
// chão: quique com restituição que cai com a força do impacto e atrito na grama que troca deslizar por rolar
const ROLL = 0.9;
export function ground(s, dt) {
  const v = s.v, w = s.w;
  s.p.y = R;
  if (v.y < -0.6) {
    const vn = -v.y, e = clamp(0.84 - 0.016 * vn, 0.55, 0.78); // bola de campo cheia em grama boa: solta de 2 m, volta ~1 m
    // velocidade do ponto que toca a grama: v + ω × (0, -R, 0)
    const cx = v.x + w.z * R, cz = v.z - w.x * R, cl = Math.hypot(cx, cz);
    v.y = vn * e;
    if (cl > 1e-4) {
      const dv = Math.min(0.55 * (1 + e) * vn, 0.4 * cl); // desliza com atrito, ou já sai rolando
      const ux = cx / cl, uz = cz / cl;
      v.x -= ux * dv; v.z -= uz * dv;
      w.z -= ux * dv * 1.5 / R; w.x += uz * dv * 1.5 / R; // bola oca: I = ⅔ m R²
    }
    return vn;
  }
  v.y = 0;
  const h = Math.hypot(v.x, v.z);
  if (h > 0) { const f = Math.max(0, h - ROLL * dt) / h; v.x *= f; v.z *= f; }
  w.set(v.z / R, w.y * Math.exp(-3 * dt), -v.x / R); // rolando: o giro acompanha o chão
  return 0;
}

export const speedOf = (mode, p) => mode === 'falta' ? 20 + p * 15 : 14 + p * 21;
export function spinOf(cx, cy, p) { const k = 0.6 + 0.6 * p; return new Vec(-cy * 42 * k, cx * 48 * k, 0); }
export function launchVel(v, yaw, pitch) { return new Vec(Math.sin(yaw) * Math.cos(pitch) * v, Math.sin(pitch) * v, -Math.cos(yaw) * Math.cos(pitch) * v); }

// Simula até o plano z = zPlane. `store` (opcional) guarda pontos do caminho, até `max`.
export function simToPlane(p0, v0, w, zPlane, store, max = 500) {
  const s = { p: p0.clone(), v: v0.clone(), w: w.clone(), t: 0, knuck: null };
  for (let i = 0; i < 360 * 4; i++) {
    ballForces(s, DT, false);
    if (store && i % 3 === 0 && store.length < max - 1) store.push(s.p.clone());
    if (s.p.z <= zPlane) { if (store) store.push(s.p.clone()); return { P: [s.p.x, s.p.y], t: s.t }; }
    if (s.p.y <= R + 1e-4 && s.v.lengthSq() < 0.04) return null;
  }
  return null;
}
// acha a direção do chute para a bola passar no alvo (com gravidade, ar e efeito)
export function solve(p0, v, w, tx, ty) {
  const D = Math.hypot(tx - p0.x, p0.z), tf = D / v;
  let yaw = Math.atan2(tx - p0.x, p0.z), pitch = Math.atan((ty - R + 0.5 * G * tf * tf * 1.2) / D);
  for (let i = 0; i < 12; i++) {
    const r = simToPlane(p0, launchVel(v, yaw, pitch), w, 0);
    if (!r) { pitch = Math.min(1, pitch + 0.06); continue; }
    const ex = tx - r.P[0], ey = ty - r.P[1];
    if (Math.abs(ex) < 0.01 && Math.abs(ey) < 0.01) break;
    yaw += ex / D * 0.95; pitch = clamp(pitch + ey / D * 0.95, -0.1, 1);
  }
  return { yaw, pitch };
}

// Barreira de 4 a 9,15 m da bola, cobrindo o canto mais perto (centros dos jogadores, no chão).
export function barrierFor(ballPos) {
  const sx = Math.sign(ballPos.x || 1);
  const dir = new Vec(sx * 2.2, 0, 0).sub(ballPos).setY(0).normalize();
  const c = ballPos.clone().addScaledVector(dir, 9.15), side = new Vec(-dir.z, 0, dir.x);
  return [-1.5, -0.5, 0.5, 1.5].map(i => c.clone().addScaledVector(side, i * WALL_GAP));
}
// falta: a bola passa pela barreira? (mesma cápsula do jogo, com o pulo previsto pelo tempo)
export function wallClear(p0, v0, w, pts) {
  const s = { p: p0.clone(), v: v0.clone(), w: w.clone(), t: 0, knuck: null }, rr = (0.21 + R) ** 2;
  for (let i = 0; i < 360 * 2; i++) {
    ballForces(s, DT, false);
    if (s.p.z <= 0) return true;
    const t = s.t - 0.12, j = t > 0 && t < 0.45 ? 0.32 * Math.sin(Math.PI * t / 0.45) : 0;
    for (const b of pts) {
      const dx = s.p.x - b.x, dz = s.p.z - b.z; if (dx * dx + dz * dz > rr) continue;
      const dy = s.p.y - clamp(s.p.y, 0.2 + j, 1.7 + j);
      if (dx * dx + dy * dy + dz * dz < rr) return false;
    }
  }
  return true;
}
// mira atrás da barreira: põe efeito por cima (folha seca) até a bola passar, como faria o batedor.
// A folha seca depende da batida (pedido do dono em 2026-12-21: controlar a parábola sem ficar fácil): com perfeito ou bom
// a bola cai como planejado; com normal cai menos (DIP_BY_GRADE) e tende a pegar na barreira; com ruim quase não cai.
// Sem grade (a prévia do celular) mostra a batida certa. aim.manual: o jogador escolheu o efeito (protótipo das miras), sem ajuda.
export const DIP_BY_GRADE = { perfeito: 1, bom: 1, normal: 0.7, ruim: 0.3 };
// Mira "Toque" (falta do app, pedido do dono em 2026-12-21): o ponto da bola onde o pé bate decide o chute, como na vida
// real. aim.cy é a altura do contato (+1 em cima, −1 embaixo): embaixo a bola sobe, em cima sai baixa e tensa. aim.cx é o
// lado: batendo no lado direito a bola sai para a direita e faz a curva voltando para a esquerda (arco do lado direito).
// O toque no gol (aim.x) só dá a direção: a altura com que a bola chega sai da física. Todo chute por cima leva o efeito
// de cima para baixo do peito do pé (CONTACT_TOPSPIN), que faz a bola cair depois da barreira.
export const CONTACT_TOPSPIN = 1.8;
export function contactPitch(c) { return c >= 0 ? 0.22 - 0.08 * c : 0.22 + 0.33 * -c; }
export function contactShot(ballPos, aim, p, v) {
  const w = spinOf(aim.cx, aim.cy < 0 ? CONTACT_TOPSPIN : 0.5, p), pitch = contactPitch(aim.cy);
  let yaw = Math.atan2(aim.x - ballPos.x, ballPos.z);
  for (let i = 0; i < 10; i++) {
    const r = simToPlane(ballPos, launchVel(v, yaw, pitch), w, 0);
    if (!r) break;
    const ex = aim.x - r.P[0];
    if (Math.abs(ex) < 0.01) break;
    yaw += ex / ballPos.z * 0.95;
  }
  return { w, sol: { yaw, pitch }, dip: 0 };
}
export function fkSpin(ballPos, aim, pts, p, v, grade) {
  if (aim.manual) return contactShot(ballPos, aim, p, v);
  let w = spinOf(aim.cx, aim.cy, p), sol = solve(ballPos, v, w, aim.x, aim.y);
  if (!pts || aim.manual || aim.cy !== 0 || aim.y < 1.75 || wallClear(ballPos, launchVel(v, sol.yaw, sol.pitch), w, pts)) return { w, sol, dip: 0 };
  for (const need of [0.35, 0.6, 0.85, 1.1]) {
    const w2 = spinOf(aim.cx, need, p), s2 = solve(ballPos, v, w2, aim.x, aim.y);
    if (!wallClear(ballPos, launchVel(v, s2.yaw, s2.pitch), w2, pts)) continue;
    const k = grade ? DIP_BY_GRADE[grade] ?? 1 : 1;
    if (k === 1) return { w: w2, sol: s2, dip: need };
    // a batida não deu todo o efeito: o pé mira igual (mesma direção), mas a bola gira menos e cai menos
    const cy = need * k;
    return { w: spinOf(aim.cx, cy, p), sol: s2, dip: cy };
  }
  return { w, sol, dip: 0 };
}

// ---------- Barras de força e do perfeito ----------
export const POWER_PERIOD = 0.8;                 // segundos de 0 a 100% da força
// Pênalti (dono, 2026-12-21: "muito fáceis"): barra mais fina e mais rápida que a da falta, sobretudo na força média, em que
// o perfeito saía em 80% das vezes. A falta continua com os valores de antes.
// Varreduras por segundo do cursor do perfeito.
export const perfSpeed = (p, mode) => mode === 'penalti' ? 1.25 + 1.2 * p : 0.85 + 1.5 * p;
// Meia-largura de cada faixa, a partir do meio da barra (0,5). Quanto mais força, mais estreitas.
export function bands(p, mode) {
  const w = (mode === 'penalti' ? 0.16 - 0.09 * p : 0.26 - 0.18 * p) / 2;
  return { perfeito: w, bom: w * 2.4, normal: w * 4.4 };
}
// Nota da barra: u é onde o cursor parou (0 a 1). m vai de 0 (perfeito) a 1 (na ponta da barra).
export function gradeOf(p, u, mode) {
  const e = u - 0.5, a = Math.abs(e), b = bands(p, mode);
  const m = a <= b.perfeito ? 0 : (a - b.perfeito) / (0.5 - b.perfeito);
  const grade = a <= b.perfeito ? 'perfeito' : a <= b.bom ? 'bom' : a <= b.normal ? 'normal' : 'ruim';
  return { e, m, grade };
}
// Os toques viram força e posição do cursor: tPow e tPerf são os segundos que cada barra correu até o toque;
// barPhase é onde o cursor do perfeito começou (o servidor sorteia a cada cobrança).
export function powerOf(tPow) { return tri(tPow / POWER_PERIOD); }
export function cursorOf(p, tPerf, barPhase, mode) { return tri(tPerf * perfSpeed(p, mode) + barPhase); }

export function ballStart(mode, spot) {
  if (mode === 'penalti') return new Vec(0, R, PENALTY_SPOT[1]);
  const [x, z] = SPOTS_FALTA[((spot % SPOTS_FALTA.length) + SPOTS_FALTA.length) % SPOTS_FALTA.length];
  return new Vec(x, R, z);
}

// O chute inteiro a partir dos toques. noise = dois números da normal padrão (o servidor sorteia).
// Devolve a direção, a velocidade, o giro e o que a física vê: onde cruza a linha do gol e se bate na barreira.
export function planShot({ mode, spot, aim, p, u, noise = [0, 0] }) {
  const ballPos = ballStart(mode, spot), pts = mode === 'falta' ? barrierFor(ballPos) : null;
  const { e, m, grade } = gradeOf(p, u, mode);
  const vel = speedOf(mode, p) * (1 - m * 0.12), { w: spin, sol, dip } = fkSpin(ballPos, aim, pts, p, vel, grade);
  const knuck = aim.cx === 0 && aim.cy === 0 && !dip && p > 0.7; // no meio e forte: chapada
  // errou a faixa: cedo puxa para a esquerda, tarde empurra para a direita e para cima. Na falta (o dobro da distância)
  // o ângulo de erro é menor, para errar a barra custar mais ou menos os mesmos metros no gol nos dois modos.
  const dev = mode === 'falta' ? 0.55 : 1;
  const yaw = sol.yaw + Math.sign(e) * m * 0.5 * dev + noise[0] * 0.003;
  const pitch = sol.pitch + m * (e > 0 ? 0.28 : -0.1) * dev + noise[1] * 0.003;
  const v0 = launchVel(vel, yaw, pitch);
  let claim = 'alvo', x = 9, y = 9, t = null;
  if (pts && !wallClear(ballPos, v0, spin, pts)) claim = 'barreira';
  const line = simToPlane(ballPos, v0, spin, 0);
  if (line) { x = line.P[0]; y = line.P[1]; t = line.t; } else if (claim === 'alvo') claim = 'fora';
  if (claim === 'alvo' && (Math.abs(x) > HW + R || y > GH + R)) claim = 'fora';
  return {
    e, m, grade, vel, dip, knuck, yaw, pitch,
    spin: [spin.x, spin.y, spin.z], ball: [ballPos.x, ballPos.y, ballPos.z],
    claim, x, y, t,
  };
}
