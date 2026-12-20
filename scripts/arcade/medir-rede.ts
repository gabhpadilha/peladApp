/**
 * Mede a rede e a bola do minigame sem navegador. Uso: npx tsx scripts/arcade/medir-rede.ts ['{"netSlack":0.03}']
 * Confere: afundamento, vai e vem, volta da bola, e se alguma bola atravessa a malha.
 */
import { BALL_RADIUS, BAR_Y, GOAL_DEPTH, POST_X } from "../../components/arcade/constants";
import { DEFAULT_NET_TUNING, NetSolver, type NetTuning } from "../../components/arcade/net/net-solver";
import { createBall, DEFAULT_BALL_TUNING, slowInsideGoal, stepBall } from "../../components/arcade/physics/ball-physics";

const tuning: NetTuning = { ...DEFAULT_NET_TUNING, ...JSON.parse(process.argv[2] ?? "{}") };
const net = new NetSolver(tuning);

function shoot(x: number, y: number, kmh: number, up = 0, sideways = 0, seconds = 3.5) {
  net.reset();
  const ball = createBall();
  const speed = kmh / 3.6;
  ball.position = { x, y, z: 0.05 };
  ball.velocity = { x: sideways * speed, y: up * speed, z: -speed };
  const steps = tuning.netSubsteps;
  const h = 1 / 60 / steps;
  // nós do fundo perto do impacto, para ver a oscilação
  const probe: number[] = [];
  for (let i = 0; i < net.count; i++) {
    const k = i * 3;
    if (net.settled[k + 2] < -GOAL_DEPTH + 0.3 && Math.hypot(net.settled[k] - x, net.settled[k + 1] - y) < 0.4) probe.push(i);
  }
  let touch = -1;
  let deepest = 0;
  let deepestAt = 0;
  let back = 0;
  let sleepAt = 0;
  let escaped = false;
  let groundAt = 0;
  const wave: number[] = [];
  for (let n = 0; n < seconds * 60; n++) {
    for (let s = 0; s < steps; s++) {
      stepBall(ball, h, DEFAULT_BALL_TUNING);
      if (net.step(h, ball, 1) && touch < 0) touch = n / 60;
      if (touch >= 0) slowInsideGoal(ball, h);
    }
    net.measureShape();
    if (net.depth > deepest) { deepest = net.depth; deepestAt = n / 60; }
    back = Math.max(back, ball.velocity.z);
    if (touch >= 0 && !groundAt && ball.position.y < BALL_RADIUS + 0.01) groundAt = n / 60 - touch;
    wave.push(probe.reduce((sum, i) => sum + net.settled[i * 3 + 2] - net.positions[i * 3 + 2], 0) / Math.max(1, probe.length));
    if (net.isAwake) sleepAt = n / 60;
    const p = ball.position;
    if (p.z < -GOAL_DEPTH - 1.1 || Math.abs(p.x) > POST_X + 1.1 || p.y > BAR_Y + 0.9) escaped = true;
  }
  // só picos de verdade: muda de direção e passou 2 cm do pico anterior
  const peaks: [number, number][] = [];
  for (let i = 1; i < wave.length - 1; i++) {
    if ((wave[i] - wave[i - 1]) * (wave[i + 1] - wave[i]) > 0 || wave[i] === wave[i - 1]) continue;
    if (!peaks.length || Math.abs(wave[i] - peaks[peaks.length - 1][1]) > 0.02) peaks.push([i / 60 - touch, wave[i]]);
  }
  const p = ball.position;
  const outside = p.z < -GOAL_DEPTH - 0.4 || Math.abs(p.x) > POST_X + 0.4;
  return { deepest, deepestAt: deepestAt - touch, back, peaks, escaped: escaped || outside, sleepAt: sleepAt - touch, groundAt, end: p };
}

let roof = 0;
let belly = 0;
for (const id of net.panels[1].ids) roof = Math.max(roof, BAR_Y - net.settled[id * 3 + 1]);
for (const id of net.panels[0].ids) belly = Math.max(belly, Math.abs(-GOAL_DEPTH - net.settled[id * 3 + 2]));
console.log(`nós ${net.count}, fios ${net.threads.length / 2} | parada: teto cai até ${(roof * 100).toFixed(1)} cm, fundo sai ${(belly * 100).toFixed(1)} cm`);
for (const [name, args] of Object.entries({
  "meio 96": [0.3, 1.25, 96], "canto alto 96": [3.1, 2.0, 96], "canto baixo 90": [-3, 0.4, 90],
  "teto 80": [-0.8, 1.9, 77, 0.3], "fraca 45": [1, 0.7, 45], "forte 126": [2, 1.6, 126],
} as Record<string, number[]>)) {
  const r = shoot(...(args as [number, number, number]));
  console.log(
    `${name.padEnd(15)} afunda ${(r.deepest * 100).toFixed(0)} cm em ${r.deepestAt.toFixed(2)} s | vai e vem (s, cm) ${r.peaks.slice(0, 7).map(([t, d]) => `${t.toFixed(2)}:${(d * 100).toFixed(0)}`).join(" ")} | bola volta ${r.back.toFixed(1)} m/s, chão ${r.groundAt.toFixed(2)} s, fim z ${r.end.z.toFixed(1)} | para ${r.sleepAt.toFixed(1)} s${r.escaped ? " | ATRAVESSOU" : ""}`,
  );
}
if (process.argv[3] !== "rapido") {
  let escaped = 0;
  let total = 0;
  for (const kmh of [50, 90, 126, 140]) for (const x of [-3.5, -2.2, -0.6, 0.9, 2.6, 3.5]) for (const y of [0.12, 0.6, 1.3, 2.0, 2.3]) for (const side of [-0.15, 0.15]) {
    total++;
    if (shoot(x, y, kmh, y > 1.8 ? 0.1 : 0, side, 1.2).escaped) escaped++;
  }
  const start = performance.now();
  net.reset();
  const ball = createBall();
  ball.position = { x: 0, y: 1, z: -1 };
  for (let i = 0; i < 360; i++) net.step(1 / 360, ball, 1);
  console.log(`${escaped} de ${total} gols atravessaram | 1 s de rede acordada custa ${(performance.now() - start).toFixed(0)} ms de processador`);
}
