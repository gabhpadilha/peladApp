// Rede do gol: cada fio da malha é simulado (XPBD) e desenhado como corda de verdade.
//
// Física
// - Nó a cada 12 cm, 3 g por nó. O fio é uma mola forte que só puxa (fio frouxo dobra) e nunca passa de 30% de esticada.
// - A rede é montada 1,5% menor que o vão: tracionada, fica reta pelo próprio peso (gravidade de verdade, sem mola de forma).
// - Presa nas traves e no travessão; o fundo pendura nos braços dos postes de trás, a corda de cima e as amarras dos
//   lados cedem um pouco, e a corda de baixo fica estaqueada na grama.
// - A bola é uma partícula de 430 g dentro do mesmo solver: encosta na superfície dos triângulos da malha (não só nos nós),
//   de um lado só (bola de dentro fica dentro, bola de fora fica fora), com atrito. Por isso não atravessa nem fura a malha.
// - Passinhos de 1/1440 s enquanto a bola está perto ou a rede ainda balança; parada, não custa nada.
//
// Desenho
// - Cada fio é uma fita virada para a câmera com a luz de um cilindro e a torção da corda. Fio mais fino que um pixel
//   fica com um pixel e fica transparente na mesma proporção (como numa foto), então não pisca nem some de longe.
// - Nós em cada cruzamento e sombra da rede projetada no gramado pela luz principal.
export function createNet(THREE, o) {
  const { PX, BY, GD, R, scene } = o;
  const CELL = 0.24, BALL_M = 0.43, THR = 0.0028; // a física usa nó a cada 24 cm (4 nós de 3 g); o desenho, a malha de 12 cm
  const P = Object.assign({
    k: 4000,        // N/m de cada fio da física (24 cm)
    pre: 0.006,     // quanto a malha é menor que o vão (tração)
    maxS: 1.3,      // esticada máxima do fio
    rope: 1600,     // corda de cima do fundo (N/m por nó), na direção em que ela não cede
    tie: 2500,      // amarras dos cantos de trás
    peg: 8000,      // corda de baixo, estaqueada
    give: 60,      // N/m por nó na direção em que as cordas da borda cedem (para fora do gol): é a cama elástica
    pgive: 300,     // o mesmo para a corda de baixo
    cap: 0.6,         // quanto a borda pode ceder (m) antes de a corda acabar
    air: 0.25,       // amortecimento do ar (1/s)
    mu: 0.1,        // atrito bola-rede
    damp: 0.15,        // amortecimento do fio (N·s/m)
    vsep: 0.3,      // folga de velocidade com que a bola descola da malha (m/s)
    ret: 0.85,       // parte da velocidade da malha que volta para a bola quando a rede devolve
    mass: 0.012,    // massa de cada nó da física (kg); leve = o tranco se espalha rápido pela rede toda
    bend: 0,        // rigidez de tecido (N/m): a malha não enruga em dobrinhas, faz barriga lisa
    vmax: 18,       // velocidade máxima de um nó (m/s)
    sub: 4,         // passinhos por passo do jogo
  }, o.params || {});
  const NODE_M = P.mass;

  // ---------- malha ----------
  const NODE = new Map(), pos0 = [], kind = [], PANELS = [];
  // kind: 0 solto, 1 preso, 2 corda de cima, 3 amarra de trás, 4 estaca no chão
  function classify(x, y, z) {
    const front = z > -0.01, back = z < -GD + 0.01, top = y > BY - 0.01, bot = y < 0.01, side = Math.abs(Math.abs(x) - PX) < 0.01;
    if (front) return 1;
    if (back && top && side) return 1;  // cantos de cima de trás: nos braços dos postes
    if (back && top) return 2;
    if (back && side) return 3;
    if (bot) return 4;
    return 0;
  }
  const keyOf = (x, y, z) => Math.round(x * 1000) + ',' + Math.round(y * 1000) + ',' + Math.round(z * 1000);
  function nodeAt(x, y, z) {
    const key = keyOf(x, y, z);
    let id = NODE.get(key);
    if (id !== undefined) return id;
    id = pos0.length / 3; NODE.set(key, id); pos0.push(x, y, z);
    kind.push(classify(x, y, z));
    return id;
  }
  function panel(nu, nv, f, out) {
    const ids = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) ids.push(nodeAt(...f(i / (nu - 1), j / (nv - 1))));
    PANELS.push({ nu, nv, ids, out, f });
  }
  const NU = Math.round(2 * PX / CELL) + 1, NV = Math.round(BY / CELL) + 1, ND = Math.round(GD / CELL) + 1;
  panel(NU, NV, (u, v) => [-PX + u * 2 * PX, v * BY, -GD], [0, 0, -1]); // fundo
  panel(NU, ND, (u, v) => [-PX + u * 2 * PX, BY, -v * GD], [0, 1, 0]);  // teto
  panel(ND, NV, (u, v) => [-PX, v * BY, -u * GD], [-1, 0, 0]);          // lado esquerdo
  panel(ND, NV, (u, v) => [PX, v * BY, -u * GD], [1, 0, 0]);            // lado direito
  const N = pos0.length / 3;

  // fios (só os da malha: sem diagonais, o quadrado vira losango à vontade, como rede de nó)
  const cons = [], seen = new Set();
  for (const pn of PANELS) for (let j = 0; j < pn.nv; j++) for (let i = 0; i < pn.nu; i++) {
    const a = pn.ids[j * pn.nu + i];
    for (const [di, dj] of [[1, 0], [0, 1]]) {
      if (i + di >= pn.nu || j + dj >= pn.nv) continue;
      const b = pn.ids[(j + dj) * pn.nu + i + di], key = a < b ? a + ':' + b : b + ':' + a;
      if (a === b || seen.has(key)) continue;
      seen.add(key); cons.push(a, b);
    }
  }
  // dobra: liga nós a dois quadrados de distância, empurra e puxa de leve (o tecido resiste a enrugar)
  const bends = [];
  for (const pn of PANELS) for (let j = 0; j < pn.nv; j++) for (let i = 0; i < pn.nu; i++) {
    if (i + 2 < pn.nu) bends.push(pn.ids[j * pn.nu + i], pn.ids[j * pn.nu + i + 2]);
    if (j + 2 < pn.nv) bends.push(pn.ids[j * pn.nu + i], pn.ids[(j + 2) * pn.nu + i]);
  }
  const NB = bends.length / 2, BC = new Uint32Array(bends), BL = new Float32Array(NB);
  for (let c = 0; c < NB; c++) { const a = BC[2 * c] * 3, b = BC[2 * c + 1] * 3; BL[c] = Math.hypot(pos0[b] - pos0[a], pos0[b + 1] - pos0[a + 1], pos0[b + 2] - pos0[a + 2]) * (1 - P.pre); }
  const NCON = cons.length / 2, C = new Uint32Array(cons), L = new Float32Array(NCON);
  for (let c = 0; c < NCON; c++) {
    const a = C[2 * c] * 3, b = C[2 * c + 1] * 3;
    L[c] = Math.hypot(pos0[b] - pos0[a], pos0[b + 1] - pos0[a + 1], pos0[b + 2] - pos0[a + 2]) * (1 - P.pre);
  }
  // triângulos de cada painel, com o lado de fora do painel
  const tris = [], triOut = [];
  for (const pn of PANELS) for (let j = 0; j < pn.nv - 1; j++) for (let i = 0; i < pn.nu - 1; i++) {
    const a = pn.ids[j * pn.nu + i], b = pn.ids[j * pn.nu + i + 1], c = pn.ids[(j + 1) * pn.nu + i], d = pn.ids[(j + 1) * pn.nu + i + 1];
    tris.push(a, b, d, a, d, c); triOut.push(pn.out, pn.out);
  }
  const NT = tris.length / 3, T = new Uint32Array(tris), TO = new Float32Array(NT * 3);
  triOut.forEach((v, i) => { TO[i * 3] = v[0]; TO[i * 3 + 1] = v[1]; TO[i * 3 + 2] = v[2]; });

  const pos = new Float32Array(pos0), prev = new Float32Array(pos0), rest = new Float32Array(pos0), shape = new Float32Array(N * 3);
  const inv = new Float32Array(N), anc = new Float32Array(N); // 1/massa e flexibilidade da amarra (0 = sem amarra)
  const ancA = new Float32Array(N * 3); // flexibilidade da amarra em x, y, z: a borda cede para fora do gol e segura no resto
  for (let i = 0; i < N; i++) {
    const t = kind[i], x = pos0[i * 3], z = pos0[i * 3 + 2];
    inv[i] = t === 1 ? 0 : 1 / NODE_M;
    anc[i] = t === 2 ? 1 / P.rope : t === 3 ? 1 / P.tie : t === 4 ? 1 / P.peg : 0;
    const hard = anc[i], soft = t === 4 ? 1 / P.pgive : 1 / P.give;
    const backN = z < -GD + 0.01, sideN = Math.abs(Math.abs(x) - PX) < 0.01;
    ancA[i * 3] = t === 3 || (t === 4 && sideN && !backN) ? Math.max(hard, soft) : hard;
    ancA[i * 3 + 1] = hard;
    ancA[i * 3 + 2] = (t === 2 || t === 3 || (t === 4 && backN)) ? Math.max(hard, soft) : hard;
  }
  const lam = new Float32Array(NCON);

  // ---------- solver ----------
  const cv = new THREE.Vector3();
  const net = { pos, prev, rest, shape, kind, N, NCON, C, L, P, cv, awake: 0, tick: 0, touches: 0, maxSpeed: 0 };
  const G = 9.81;

  function solveThreads(h) {
    const k = P.k, at = 1 / (k * h * h), maxS = P.maxS, gam = P.damp / (k * h);
    for (let c = 0; c < NCON; c++) {
      const a = C[2 * c] * 3, b = C[2 * c + 1] * 3, wa = inv[a / 3], wb = inv[b / 3], w = wa + wb;
      if (!w) continue;
      const dx = pos[b] - pos[a], dy = pos[b + 1] - pos[a + 1], dz = pos[b + 2] - pos[a + 2];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz), l = L[c];
      if (d <= l) continue; // fio frouxo não empurra
      // amortecimento do fio (pouco: a rede vai e volta algumas vezes, como cama elástica)
      const ext = (dx * ((pos[b] - prev[b]) - (pos[a] - prev[a])) + dy * ((pos[b + 1] - prev[b + 1]) - (pos[a + 1] - prev[a + 1])) + dz * ((pos[b + 2] - prev[b + 2]) - (pos[a + 2] - prev[a + 2]))) / d;
      let s = (d - l + gam * ext) / (d * ((1 + gam) * w + at));
      if (d > l * maxS) s = Math.max(s, (d - l * maxS) / (d * w)); // passou do limite: trava
      pos[a] += dx * s * wa; pos[a + 1] += dy * s * wa; pos[a + 2] += dz * s * wa;
      pos[b] -= dx * s * wb; pos[b + 1] -= dy * s * wb; pos[b + 2] -= dz * s * wb;
    }
  }
  function solveBend(h) {
    if (!P.bend) return;
    const at = 1 / (P.bend * h * h);
    for (let c = 0; c < NB; c++) {
      const a = BC[2 * c] * 3, b = BC[2 * c + 1] * 3, wa = inv[a / 3], wb = inv[b / 3], w = wa + wb;
      if (!w) continue;
      const dx = pos[b] - pos[a], dy = pos[b + 1] - pos[a + 1], dz = pos[b + 2] - pos[a + 2];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d < 1e-6) continue;
      const s = (d - BL[c]) / (d * (w + at));
      pos[a] += dx * s * wa; pos[a + 1] += dy * s * wa; pos[a + 2] += dz * s * wa;
      pos[b] -= dx * s * wb; pos[b + 1] -= dy * s * wb; pos[b + 2] -= dz * s * wb;
    }
  }
  const ANC = [], LOW = []; // nós com amarra; nós que podem encostar no chão (as 4 fileiras de baixo)
  for (let i = 0; i < N; i++) { if (anc[i]) ANC.push(i); if (inv[i] && pos0[i * 3 + 1] < 0.5) LOW.push(i); }
  function solveAnchors(h) {
    const ih2 = 1 / (h * h);
    const cap = P.cap;
    for (const i of ANC) {
      const k3 = i * 3, w = inv[i];
      for (let a = 0; a < 3; a++) {
        let d = pos[k3 + a] - rest[k3 + a];
        d -= d * w / (w + ancA[k3 + a] * ih2);
        if (d > cap) d = cap; else if (d < -cap) d = -cap; // a corda acabou
        pos[k3 + a] = rest[k3 + a] + d;
      }
    }
    for (const i of LOW) if (pos[i * 3 + 1] < 0.004) pos[i * 3 + 1] = 0.004; // chão
  }

  // bola contra os triângulos perto dela
  const cand = new Int32Array(NT); let ncand = 0;
  const bc = { x: 0, y: 0, z: 0 }, bcp = { x: 0, y: 0, z: 0 };
  const RC = R + THR;
  function closestOnTri(px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz, out) {
    // Ericson, Real-Time Collision Detection 5.1.5: devolve o ponto e as coordenadas baricêntricas
    const abx = bx - ax, aby = by - ay, abz = bz - az, acx = cx - ax, acy = cy - ay, acz = cz - az;
    const apx = px - ax, apy = py - ay, apz = pz - az;
    const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
    if (d1 <= 0 && d2 <= 0) { out[0] = 1; out[1] = 0; out[2] = 0; return; }
    const bpx = px - bx, bpy = py - by, bpz = pz - bz;
    const d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
    if (d3 >= 0 && d4 <= d3) { out[0] = 0; out[1] = 1; out[2] = 0; return; }
    const vc = d1 * d4 - d3 * d2;
    if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); out[0] = 1 - v; out[1] = v; out[2] = 0; return; }
    const cpx = px - cx, cpy = py - cy, cpz = pz - cz;
    const d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
    if (d6 >= 0 && d5 <= d6) { out[0] = 0; out[1] = 0; out[2] = 1; return; }
    const vb = d5 * d2 - d1 * d6;
    if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); out[0] = 1 - w; out[1] = 0; out[2] = w; return; }
    const va = d3 * d6 - d5 * d4;
    if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); out[0] = 0; out[1] = 1 - w; out[2] = w; return; }
    const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; out[0] = 1 - v - w; out[1] = v; out[2] = w;
  }
  const bary = new Float32Array(3), ct = new Float32Array(64 * 7), ctd = new Float32Array(64 * 3); let nct = 0;
  let touched = false, side = 0;
  const tnx = { v: 0 }; // reaproveitado
  function solveBall(h) {
    if (!ncand) return;
    const wB = 1 / BALL_M;
    for (let ci = 0; ci < ncand; ci++) {
      const t = cand[ci], ia = T[t * 3], ib = T[t * 3 + 1], ic = T[t * 3 + 2], a = ia * 3, b = ib * 3, c = ic * 3;
      // normal do triângulo, virada para o lado de fora do painel
      const e1x = pos[b] - pos[a], e1y = pos[b + 1] - pos[a + 1], e1z = pos[b + 2] - pos[a + 2];
      const e2x = pos[c] - pos[a], e2y = pos[c + 1] - pos[a + 1], e2z = pos[c + 2] - pos[a + 2];
      let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
      const nl = Math.hypot(nx, ny, nz); if (nl < 1e-9) continue;
      nx /= nl; ny /= nl; nz /= nl;
      if (nx * TO[t * 3] + ny * TO[t * 3 + 1] + nz * TO[t * 3 + 2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      // a bola tem de ficar do lado dela: de dentro (side 1) fica para dentro, de fora (-1) fica para fora
      const sx = -side * nx, sy = -side * ny, sz = -side * nz; // normal apontando para onde a bola deve ficar
      closestOnTri(bc.x, bc.y, bc.z, pos[a], pos[a + 1], pos[a + 2], pos[b], pos[b + 1], pos[b + 2], pos[c], pos[c + 1], pos[c + 2], bary);
      const qx = bary[0] * pos[a] + bary[1] * pos[b] + bary[2] * pos[c];
      const qy = bary[0] * pos[a + 1] + bary[1] * pos[b + 1] + bary[2] * pos[c + 1];
      const qz = bary[0] * pos[a + 2] + bary[1] * pos[b + 2] + bary[2] * pos[c + 2];
      let vx = bc.x - qx, vy = bc.y - qy, vz = bc.z - qz;
      const dist = Math.hypot(vx, vy, vz), sd = vx * sx + vy * sy + vz * sz;
      let dirx, diry, dirz, C0;
      if (sd >= 0) { // do lado certo: só não pode encostar mais que o raio
        if (dist >= RC) continue;
        if (dist < 1e-7) { dirx = sx; diry = sy; dirz = sz; } else { dirx = vx / dist; diry = vy / dist; dirz = vz / dist; }
        C0 = dist - RC;
      } else { // está do outro lado: só volta se acabou de cruzar este triângulo (no passinho anterior estava do lado certo)
        const inT = bary[0] > 1e-4 && bary[1] > 1e-4 && bary[2] > 1e-4;
        if (!inT || sd < -0.08) continue;
        const sdPrev = (bcp.x - qx) * sx + (bcp.y - qy) * sy + (bcp.z - qz) * sz;
        if (sdPrev < -0.01) continue;
        dirx = sx; diry = sy; dirz = sz; C0 = sd - RC;
      }
      if (C0 < -0.08) C0 = -0.08; // nunca um tranco maior que 8 cm num passinho
      const w0 = inv[ia] * bary[0] * bary[0], w1 = inv[ib] * bary[1] * bary[1], w2 = inv[ic] * bary[2] * bary[2];
      const W = wB + w0 + w1 + w2, dl = -C0 / W;
      bc.x += dirx * dl * wB; bc.y += diry * dl * wB; bc.z += dirz * dl * wB;
      const fa = dl * inv[ia] * bary[0], fb = dl * inv[ib] * bary[1], fc = dl * inv[ic] * bary[2];
      pos[a] -= dirx * fa; pos[a + 1] -= diry * fa; pos[a + 2] -= dirz * fa;
      pos[b] -= dirx * fb; pos[b + 1] -= diry * fb; pos[b + 2] -= dirz * fb;
      pos[c] -= dirx * fc; pos[c + 1] -= diry * fc; pos[c + 2] -= dirz * fc;
      // atrito: o quanto a bola escorregou na malha neste passinho, menos o que a malha andou junto
      const mx = (bc.x - bcp.x) - (bary[0] * (pos[a] - prev[a]) + bary[1] * (pos[b] - prev[b]) + bary[2] * (pos[c] - prev[c]));
      const my = (bc.y - bcp.y) - (bary[0] * (pos[a + 1] - prev[a + 1]) + bary[1] * (pos[b + 1] - prev[b + 1]) + bary[2] * (pos[c + 1] - prev[c + 1]));
      const mz = (bc.z - bcp.z) - (bary[0] * (pos[a + 2] - prev[a + 2]) + bary[1] * (pos[b + 2] - prev[b + 2]) + bary[2] * (pos[c + 2] - prev[c + 2]));
      const mn = mx * dirx + my * diry + mz * dirz, tx = mx - mn * dirx, ty = my - mn * diry, tz = mz - mn * dirz;
      const tl = Math.hypot(tx, ty, tz), lim = P.mu * Math.abs(dl) * W; // proporcional ao empurrão normal
      if (tl > 1e-9) {
        const f = Math.min(1, lim / tl) / W;
        bc.x -= tx * f * wB; bc.y -= ty * f * wB; bc.z -= tz * f * wB;
        const ga = f * inv[ia] * bary[0], gb = f * inv[ib] * bary[1], gc = f * inv[ic] * bary[2];
        pos[a] += tx * ga; pos[a + 1] += ty * ga; pos[a + 2] += tz * ga;
        pos[b] += tx * gb; pos[b + 1] += ty * gb; pos[b + 2] += tz * gb;
        pos[c] += tx * gc; pos[c + 1] += ty * gc; pos[c + 2] += tz * gc;
      }
      touched = true;
      if (nct < 64) { const q = nct * 7; ct[q] = ia; ct[q + 1] = ib; ct[q + 2] = ic; ct[q + 3] = bary[0]; ct[q + 4] = bary[1]; ct[q + 5] = bary[2]; ctd[nct * 3] = dirx; ctd[nct * 3 + 1] = diry; ctd[nct * 3 + 2] = dirz; nct++; }
    }
  }
  function findCandidates(x0, y0, z0, x1, y1, z1) {
    ncand = 0;
    const lo = [Math.min(x0, x1) - 0.6, Math.min(y0, y1) - 0.6, Math.min(z0, z1) - 0.6], hi = [Math.max(x0, x1) + 0.6, Math.max(y0, y1) + 0.6, Math.max(z0, z1) + 0.6];
    for (let t = 0; t < NT; t++) {
      const a = T[t * 3] * 3;
      if (pos[a] < lo[0] || pos[a] > hi[0] || pos[a + 1] < lo[1] || pos[a + 1] > hi[1] || pos[a + 2] < lo[2] || pos[a + 2] > hi[2]) continue;
      cand[ncand++] = t;
    }
  }

  // um passo do jogo (dt), em P.sub passinhos. ball = { p, v } já andou de `from` até ball.p neste passo.
  net.step = function (dt, ball, from, sd) {
    const near = ball && ball.p.z < 0.5 && ball.p.z > -GD - 1.5 && Math.abs(ball.p.x) < PX + 1.2 && ball.p.y < BY + 1;
    if (near) net.awake = Math.max(net.awake, 1.5);
    if (net.awake <= 0) return false;
    const n = P.sub, h = dt / n, damp = Math.max(0, 1 - P.air * h), gy = -G * h * h;
    touched = false; side = sd || (ball && ball.p.z < 0 && Math.abs(ball.p.x) < PX && ball.p.y < BY ? 1 : -1);
    let vbx = 0, vby = 0, vbz = 0;
    if (near) {
      const fx = from ? from.x : ball.p.x, fy = from ? from.y : ball.p.y, fz = from ? from.z : ball.p.z;
      vbx = (ball.p.x - fx) / dt; vby = (ball.p.y - fy) / dt; vbz = (ball.p.z - fz) / dt;
      bc.x = fx; bc.y = fy; bc.z = fz;
      findCandidates(fx, fy, fz, ball.p.x, ball.p.y, ball.p.z);
    } else ncand = 0;
    let vmax = 0;
    for (let s = 0; s < n; s++) {
      // integra; a velocidade de cada nó tem teto (a correção de posição do solver não pode virar estilingue)
      const vl = P.vmax * h, vl2 = vl * vl;
      for (let i = 0; i < N; i++) {
        if (!inv[i]) continue;
        const k3 = i * 3;
        const x = pos[k3], y = pos[k3 + 1], z = pos[k3 + 2];
        let vx = (x - prev[k3]) * damp, vy = (y - prev[k3 + 1]) * damp, vz = (z - prev[k3 + 2]) * damp;
        const v2 = vx * vx + vy * vy + vz * vz;
        if (v2 > vl2) { const f = vl / Math.sqrt(v2); vx *= f; vy *= f; vz *= f; }
        pos[k3] = x + vx; pos[k3 + 1] = y + vy + gy; pos[k3 + 2] = z + vz;
        prev[k3] = x; prev[k3 + 1] = y; prev[k3 + 2] = z;
      }
      if (near) { bcp.x = bc.x; bcp.y = bc.y; bcp.z = bc.z; bc.x += vbx * h; bc.y += vby * h; bc.z += vbz * h; }
      solveThreads(h);
      solveBend(h);
      solveAnchors(h);
      if (near) solveBall(h);
      if (near) {
        vbx = (bc.x - bcp.x) / h; vby = (bc.y - bcp.y) / h; vbz = (bc.z - bcp.z) / h;
        // a correção de posição do contato não vira velocidade de mola: a bola sai da malha no máximo a VSEP
        // da velocidade da própria malha (rede absorve o choque, como na vida real)
        for (let c = 0; c < nct; c++) {
          const q = c * 7, a = ct[q] * 3, b = ct[q + 1] * 3, e = ct[q + 2] * 3, w0 = ct[q + 3], w1 = ct[q + 4], w2 = ct[q + 5];
          const nx = (w0 * (pos[a] - prev[a]) + w1 * (pos[b] - prev[b]) + w2 * (pos[e] - prev[e])) / h;
          const ny = (w0 * (pos[a + 1] - prev[a + 1]) + w1 * (pos[b + 1] - prev[b + 1]) + w2 * (pos[e + 1] - prev[e + 1])) / h;
          const nz = (w0 * (pos[a + 2] - prev[a + 2]) + w1 * (pos[b + 2] - prev[b + 2]) + w2 * (pos[e + 2] - prev[e + 2])) / h;
          const dx = ctd[c * 3], dy = ctd[c * 3 + 1], dz = ctd[c * 3 + 2];
          // a malha que volta só devolve parte da velocidade dela à bola (a bola amassa e escorrega na malha)
          const vn = vbx * dx + vby * dy + vbz * dz, vm = nx * dx + ny * dy + nz * dz, cap = Math.max(0, vm) * P.ret + P.vsep;
          if (vn > cap) { const f = vn - cap; vbx -= dx * f; vby -= dy * f; vbz -= dz * f; }
        }
        nct = 0;
      }
    }
    for (let i = 0; i < N; i++) { if (!inv[i]) continue; const k3 = i * 3, v = Math.abs(pos[k3] - prev[k3]) + Math.abs(pos[k3 + 1] - prev[k3 + 1]) + Math.abs(pos[k3 + 2] - prev[k3 + 2]); if (v > vmax) vmax = v; }
    net.maxSpeed = vmax / h;
    if (!near) { net.awake -= dt; if (net.maxSpeed > 0.03) net.awake = Math.max(net.awake, 0.2); }
    net.dirty = true;
    if (near && touched) {
      ball.p.set(bc.x, bc.y, bc.z); ball.v.set(vbx, vby, vbz); net.touches++;
    }
    return near && touched;
  };

  // assenta uma vez ao abrir: a rede cai e se estica até o equilíbrio de verdade (com a tração e o peso)
  (function settle() {
    const h = 1 / 1440, gy = -G * h * h;
    for (let s = 0; s < 2400; s++) {
      const damp = 0.96;
      for (let i = 0; i < N; i++) {
        if (!inv[i]) continue; const k3 = i * 3;
        const x = pos[k3], y = pos[k3 + 1], z = pos[k3 + 2];
        pos[k3] = x + (x - prev[k3]) * damp; pos[k3 + 1] = y + (y - prev[k3 + 1]) * damp + gy; pos[k3 + 2] = z + (z - prev[k3 + 2]) * damp;
        prev[k3] = x; prev[k3 + 1] = y; prev[k3 + 2] = z;
      }
      solveThreads(h); solveThreads(h); solveBend(h); solveAnchors(h);
    }
    shape.set(pos); prev.set(pos);
  })();
  net.reset = () => { pos.set(shape); prev.set(shape); net.awake = 0; net.dirty = true; };

  // ---------- desenho ----------
  // malha do desenho: cada quadrado da física (24 cm) vira 4 de 12 cm; os nós do meio seguem uma curva suave
  // (Catmull-Rom pelos 16 nós em volta), então a barriga da rede sai lisa, sem quina a cada 24 cm
  const VNODE = new Map(), vi = [], vw = [], vkind = [], vcons = [], vseen = new Set();
  function vnodeAt(pn, I, J) { // I, J contados em meias células
    const nu = pn.nu, nv = pn.nv, x = pn.f(I / (2 * (nu - 1)), J / (2 * (nv - 1))), key = keyOf(...x);
    let id = VNODE.get(key);
    if (id !== undefined) return id;
    id = vkind.length; VNODE.set(key, id); vkind.push(classify(...x));
    const i0 = I >> 1, j0 = J >> 1, CR = [-1 / 16, 9 / 16, 9 / 16, -1 / 16], ONE = [0, 1, 0, 0];
    const wi = I & 1 ? CR : ONE, wj = J & 1 ? CR : ONE, cl = (v, n) => Math.max(0, Math.min(n - 1, v));
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) {
      vi.push(pn.ids[cl(j0 - 1 + b, nv) * nu + cl(i0 - 1 + a, nu)]); vw.push(wi[a] * wj[b]);
    }
    return id;
  }
  for (const pn of PANELS) {
    const nu = 2 * pn.nu - 1, nv = 2 * pn.nv - 1, g = [];
    for (let J = 0; J < nv; J++) for (let I = 0; I < nu; I++) g.push(vnodeAt(pn, I, J));
    for (let J = 0; J < nv; J++) for (let I = 0; I < nu; I++) for (const [di, dj] of [[1, 0], [0, 1]]) {
      if (I + di >= nu || J + dj >= nv) continue;
      const a = g[J * nu + I], b = g[(J + dj) * nu + I + di], key = a < b ? a + ':' + b : b + ':' + a;
      if (a === b || vseen.has(key)) continue;
      vseen.add(key); vcons.push(a, b);
    }
  }
  const VN = vkind.length, VI = new Uint32Array(vi), VW = new Float32Array(vw), NVC = vcons.length / 2;
  const TW = 64, TH = Math.ceil(VN / TW), tdata = new Float32Array(TW * TH * 4);
  const posTex = new THREE.DataTexture(tdata, TW, TH, THREE.RGBAFormat, THREE.FloatType);
  posTex.minFilter = posTex.magFilter = THREE.NearestFilter; posTex.needsUpdate = true;
  const res = new THREE.Vector2(1, 1);
  const key = o.light; // DirectionalLight principal
  const lightDir = new THREE.Vector3(), shadowDir = new THREE.Vector3();
  const U = {
    uPos: { value: posTex }, uTexW: { value: TW }, uRes: { value: res }, uMinPx: { value: 1.25 },
    uLight: { value: lightDir }, uLightCol: { value: new THREE.Color(0xfff4e2).multiplyScalar(2.2) },
    uSky: { value: new THREE.Color(0xe4ecff).multiplyScalar(0.9) }, uGround: { value: new THREE.Color(0x2f5a2a).multiplyScalar(0.9) },
    uColor: { value: new THREE.Color(0xeeeee6) }, uShadowDir: { value: shadowDir }, uShadow: { value: 0 },
  };
  const common = `
    uniform sampler2D uPos; uniform int uTexW; uniform vec2 uRes; uniform float uMinPx, uShadow; uniform vec3 uShadowDir;
    vec3 nodeP(float i) { int k = int(i + 0.5); vec3 p = texelFetch(uPos, ivec2(k % uTexW, k / uTexW), 0).xyz;
      if (uShadow > 0.5) { p -= uShadowDir * (p.y / uShadowDir.y); p.y = 0.006; } return p; }`;
  const threadVS = common + `
    attribute vec2 aAB; attribute float aRad;
    varying float vU, vT, vCov, vHw; varying vec3 vAcross, vToCam;
    void main() {
      vec3 a = nodeP(aAB.x), b = nodeP(aAB.y);
      float along = position.x, sd = position.y;
      mat4 vp = projectionMatrix * viewMatrix;
      vec4 ca = vp * vec4(a, 1.0), cb = vp * vec4(b, 1.0);
      vec2 sa = ca.xy / ca.w * uRes * 0.5, sb = cb.xy / cb.w * uRes * 0.5;
      vec2 d = sb - sa; float dl = length(d); d = dl > 1e-5 ? d / dl : vec2(1.0, 0.0);
      vec2 nrm = vec2(-d.y, d.x);
      vec4 cw = along < 0.5 ? ca : cb;
      float pxPerM = projectionMatrix[1][1] * uRes.y * 0.5 / max(cw.w, 1e-3);
      float wpx = aRad * pxPerM, hw = max(wpx, uMinPx * 0.5);
      vCov = clamp(wpx / hw, 0.0, 1.0); vHw = hw;
      vec2 off = nrm * sd * hw + d * (along < 0.5 ? -1.0 : 1.0) * hw * 0.5; // estica meia largura nas pontas: sem buraco no nó
      cw.xy += off / (uRes * 0.5) * cw.w;
      gl_Position = cw;
      vec3 w = along < 0.5 ? a : b;
      vec3 toCam = normalize(cameraPosition - w), dir = normalize(b - a + 1e-6);
      vec3 across = normalize(cross(dir, toCam) + 1e-6);
      vec2 acS = (vp * vec4(w + across * 0.01, 1.0)).xy / max(cw.w, 1e-3) - (vp * vec4(w, 1.0)).xy / max(cw.w, 1e-3);
      if (dot(acS, nrm) < 0.0) across = -across;
      vU = sd; vT = along * length(b - a) + (aAB.x * 0.37); vAcross = across; vToCam = toCam;
    }`;
  const threadFS = `
    uniform float uShadow; uniform vec3 uLight, uLightCol, uSky, uGround, uColor;
    varying float vU, vT, vCov, vHw; varying vec3 vAcross, vToCam;
    void main() {
      float edge = clamp((1.0 - abs(vU)) * vHw + 0.5, 0.0, 1.0); // borda suave de 1 pixel
      if (uShadow > 0.5) { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.32 * vCov * edge); return; }
      float u = clamp(vU, -1.0, 1.0), s = sqrt(max(0.0, 1.0 - u * u));
      vec3 n = normalize(vAcross * u + vToCam * s);
      float twist = 0.5 + 0.5 * sin(vT * 560.0 + u * 2.6);           // corda torcida: 3 pernas, passo de ~1 cm
      float fib = mix(0.72, 1.0, twist) * mix(0.94, 1.0, fract(sin(vT * 91.7) * 4375.5));
      float ndl = dot(n, uLight), diff = max(0.0, ndl * 0.75 + 0.25);
      vec3 hemi = mix(uGround, uSky, n.y * 0.5 + 0.5);
      vec3 hv = normalize(uLight + vToCam);
      float sheen = pow(max(0.0, dot(n, hv)), 18.0) * 0.35;            // brilho de fio de polietileno
      vec3 col = uColor * fib * (hemi * 0.55 + uLightCol * diff * 0.5) + uLightCol * sheen * 0.4 * fib;
      col *= mix(0.55, 1.0, s);                                         // a borda do cilindro escurece
      gl_FragColor = vec4(col, vCov * edge);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const quad = new THREE.InstancedBufferGeometry();
  quad.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], 3));
  quad.setIndex([0, 1, 2, 1, 3, 2]);
  const ab = new Float32Array(NVC * 2), rad = new Float32Array(NVC);
  for (let c = 0; c < NVC; c++) {
    const a = vcons[2 * c], b = vcons[2 * c + 1];
    ab[c * 2] = a; ab[c * 2 + 1] = b; rad[c] = vkind[a] && vkind[a] === vkind[b] && vkind[a] !== 4 ? THR * 2.2 : THR; // corda de borda mais grossa
  }
  quad.setAttribute('aAB', new THREE.InstancedBufferAttribute(ab, 2));
  quad.setAttribute('aRad', new THREE.InstancedBufferAttribute(rad, 1));
  quad.instanceCount = NVC;
  const mk = (shadow) => new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, { uShadow: { value: shadow ? 1 : 0 } }), vertexShader: threadVS, fragmentShader: threadFS,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  const threads = new THREE.Mesh(quad, mk(false)); threads.frustumCulled = false; threads.renderOrder = 3;
  const shadowMesh = new THREE.Mesh(quad, mk(true)); shadowMesh.frustumCulled = false; shadowMesh.renderOrder = 1;
  scene.add(shadowMesh, threads);

  // nós: um ponto um pouco mais grosso em cada cruzamento
  const knotVS = common + `
    attribute float aI;
    varying vec2 vQ; varying float vCov; varying vec3 vToCam;
    void main() {
      vec3 p = nodeP(aI);
      vec4 c = projectionMatrix * viewMatrix * vec4(p, 1.0);
      float pxPerM = projectionMatrix[1][1] * uRes.y * 0.5 / max(c.w, 1e-3);
      float rpx = 0.0055 * pxPerM, r = max(rpx, uMinPx * 0.6);
      vCov = clamp(rpx / r, 0.0, 1.0); vQ = position.xy; vToCam = normalize(cameraPosition - p);
      c.xy += position.xy * r / (uRes * 0.5) * c.w;
      gl_Position = c;
    }`;
  const knotFS = `
    uniform vec3 uLight, uLightCol, uSky, uGround, uColor;
    varying vec2 vQ; varying float vCov; varying vec3 vToCam;
    void main() {
      float r2 = dot(vQ, vQ); if (r2 > 1.0) discard;
      float z = sqrt(1.0 - r2);
      float l = 0.6 + 0.4 * z;
      vec3 col = uColor * l * (mix(uGround, uSky, 0.6) * 0.55 + uLightCol * max(0.25, dot(vToCam, uLight)) * 0.45);
      gl_FragColor = vec4(col, vCov * smoothstep(1.0, 0.7, r2));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const kq = new THREE.InstancedBufferGeometry();
  kq.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3));
  kq.setIndex([0, 1, 2, 1, 3, 2]);
  const ki = new Float32Array(VN); for (let i = 0; i < VN; i++) ki[i] = i;
  kq.setAttribute('aI', new THREE.InstancedBufferAttribute(ki, 1)); kq.instanceCount = VN;
  const knots = new THREE.Mesh(kq, new THREE.ShaderMaterial({ uniforms: U, vertexShader: knotVS, fragmentShader: knotFS, transparent: true, depthWrite: false, fog: false }));
  knots.frustumCulled = false; knots.renderOrder = 4; scene.add(knots);

  net.draw = function (renderer) {
    renderer.getDrawingBufferSize(res);
    if (key) {
      key.updateMatrixWorld();
      lightDir.subVectors(key.position, key.target.position).normalize();
      shadowDir.copy(lightDir).negate();
    }
    if (!net.dirty) return;
    for (let v = 0; v < VN; v++) {
      let x = 0, y = 0, z = 0;
      for (let k = 0; k < 16; k++) { const w = VW[v * 16 + k]; if (!w) continue; const p = VI[v * 16 + k] * 3; x += pos[p] * w; y += pos[p + 1] * w; z += pos[p + 2] * w; }
      tdata[v * 4] = x; tdata[v * 4 + 1] = y; tdata[v * 4 + 2] = z;
    }
    posTex.needsUpdate = true; net.dirty = false;
  };
  net.dirty = true;
  net.meshes = { threads, knots, shadowMesh };
  return net;
}
