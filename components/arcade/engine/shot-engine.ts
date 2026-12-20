import {
  BALL_RADIUS,
  BAR_Y,
  FIXED_STEP,
  GOAL_HALF_WIDTH,
  GOAL_HEIGHT,
  MAX_FRAME_DELTA,
  PENALTY_DISTANCE,
  POST_RADIUS,
  POST_X,
  WALL_DISTANCE,
} from "../constants";
import { clamp, copyVec, lengthOf, vec, type Vec } from "../math";
import { NetSolver } from "../net/net-solver";
import {
  cloneBall,
  collideCapsule,
  createBall,
  slowInsideGoal,
  stepBall,
  type Capsule,
} from "../physics/ball-physics";
import { launchVelocity, solveAim } from "../physics/shot-solver";
import type { ControlMode, KeeperLevel, Phase, ShotMode, Tuning } from "../store/game-store";
import { KeeperBrain, skillOf, type SaveMove } from "./keeper-brain";

export interface KeeperPart extends Capsule {
  isGlove: boolean;
}

/** Corpo do goleiro visto pela física: quem implementa é a animação. */
export interface KeeperBody {
  parts: KeeperPart[];
  hands: Vec;
  speedX: number;
  speedY: number;
  startSave: (move: SaveMove, x: number) => void;
  update: (delta: number, x: number) => void;
}

/** Batedor: toca a corrida e diz em quantos segundos o pé encosta na bola. */
export interface KickerBody {
  startRun: () => number;
}

export type GameEvent =
  | { type: "phase"; phase: Phase }
  | { type: "kick"; speed: number; power: number; grade: string; info: string }
  | { type: "bounce"; speed: number; position: Vec }
  | { type: "post"; speed: number; position: Vec }
  | { type: "save"; speed: number; position: Vec }
  | { type: "wall"; speed: number; position: Vec }
  | { type: "net"; speed: number; position: Vec }
  | { type: "goal"; speed: number; isTopCorner: boolean; isPerfect: boolean; detail: string }
  | { type: "result"; title: string; detail: string; isGoal: boolean }
  | { type: "reset" };

interface ShotFlags {
  isInsideMouth: boolean | null;
  isGoal: boolean;
  hasHitPost: boolean;
  hasHitWall: boolean;
  hasHitKeeper: boolean;
  hasHitNet: boolean;
}

export interface GameConfig {
  mode: ShotMode;
  level: KeeperLevel;
  control: ControlMode;
  hasSlowMotion: boolean;
}

const FRAME: Capsule[] = [
  { a: vec(-POST_X, 0, 0), b: vec(-POST_X, BAR_Y, 0), radius: POST_RADIUS, restitution: 0.7 },
  { a: vec(POST_X, 0, 0), b: vec(POST_X, BAR_Y, 0), radius: POST_RADIUS, restitution: 0.7 },
  { a: vec(-POST_X, BAR_Y, 0), b: vec(POST_X, BAR_Y, 0), radius: POST_RADIUS, restitution: 0.7 },
];
const FREEKICK_SPOTS: [number, number][] = [[-5.5, 21], [4.5, 19.5], [0.8, 24], [-9, 18.5], [7.5, 23]];
const BOARD_Z = -5;
/** Toque logo depois de a barra aparecer é o dedo do gesto, não uma escolha. */
const TAP_GUARD = 0.3;
const newFlags = (): ShotFlags => ({
  isInsideMouth: null,
  isGoal: false,
  hasHitPost: false,
  hasHitWall: false,
  hasHitKeeper: false,
  hasHitNet: false,
});
const gaussian = (): number =>
  Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const triangleWave = (t: number): number => 1 - Math.abs((t % 2) - 1);

/** Regras e física de uma cobrança, sem React e sem Three.js: o mesmo código pode rodar no servidor depois. */
export class ShotEngine {
  readonly ball = createBall();
  readonly net: NetSolver;
  readonly keeper = new KeeperBrain();
  readonly kickSpot = vec(0, BALL_RADIUS, PENALTY_DISTANCE);
  readonly aim = { x: 0, y: 1.2, curve: 0 };
  /** Posição da bola para desenhar, interpolada entre dois passos fixos. */
  readonly drawn = vec(0, BALL_RADIUS, PENALTY_DISTANCE);
  readonly wall = { isOn: false, spots: [] as Vec[], jump: 0 };
  phase: Phase = "aim";
  flags = newFlags();
  keeperBody: KeeperBody | null = null;
  kickerBody: KickerBody | null = null;
  timeScale = 1;
  isCaught = false;
  /** Barras do modo clássico: 0 a 1. */
  powerCursor = 0;
  accuracyCursor = 0;
  accuracyZone = 0.2;

  private readonly previous = vec(0, BALL_RADIUS, PENALTY_DISTANCE);
  private accumulator = 0;
  private barClock = 0;
  private slowTimer = 0;
  private restTimer = 0;
  private runTimer = 0;
  private awayTime = 0;
  private pending: { power: number; miss: number } | null = null;
  private isPerfect = false;
  private spotIndex = 0;

  constructor(
    private readonly tuning: Tuning,
    private readonly readConfig: () => GameConfig,
    private readonly emit: (event: GameEvent) => void,
  ) {
    this.net = new NetSolver(tuning);
    this.net.tuning = tuning;
  }

  resetShot(): void {
    const { mode } = this.readConfig();
    const { ball, wall, keeper } = this;
    this.flags = newFlags();
    this.timeScale = 1;
    this.slowTimer = 0;
    this.awayTime = 0;
    this.isCaught = false;
    this.pending = null;
    ball.velocity = vec();
    ball.spin = vec();
    ball.knuckle = null;
    ball.time = 0;
    wall.isOn = mode === "freekick";
    wall.jump = 0;
    if (mode === "penalty") {
      copyVec(ball.position, vec(0, BALL_RADIUS, PENALTY_DISTANCE));
      Object.assign(this.aim, { x: 0, y: 1.2, curve: 0 });
      keeper.reset(0);
    } else {
      const [x, z] = FREEKICK_SPOTS[this.spotIndex++ % FREEKICK_SPOTS.length];
      const side = Math.sign(x || 1);
      copyVec(ball.position, vec(x, BALL_RADIUS, z));
      // barreira de 4 a 9,15 m, cobrindo o canto mais perto
      const tx = side * 2.2 - x;
      const size = Math.hypot(tx, z);
      const dx = tx / size;
      const dz = -z / size;
      wall.spots = [-1.5, -0.5, 0.5, 1.5].map((i) =>
        vec(x + dx * WALL_DISTANCE - dz * i * 0.46, 0, z + dz * WALL_DISTANCE + dx * i * 0.46),
      );
      Object.assign(this.aim, { x: -side * 2.6, y: 1.9, curve: 0 });
      keeper.reset(-side * 0.9);
    }
    copyVec(this.kickSpot, ball.position);
    copyVec(this.previous, ball.position);
    copyVec(this.drawn, ball.position);
    this.net.reset();
    this.setPhase("aim");
    this.emit({ type: "reset" });
  }

  /** Gesto pronto: alvo no plano do gol, curva (-1 a 1) e, no modo de gesto, força e erro. */
  swipe(aim: { x: number; y: number; curve: number }, power: number, miss: number): void {
    if (this.phase !== "aim") return;
    this.aim.x = clamp(aim.x, -GOAL_HALF_WIDTH - 3, GOAL_HALF_WIDTH + 3);
    this.aim.y = clamp(aim.y, 0.05, GOAL_HEIGHT + 3);
    this.aim.curve = clamp(aim.curve, -0.85, 0.85);
    if (this.readConfig().control === "bars") {
      this.barClock = 0;
      this.setPhase("power");
      return;
    }
    this.startRun(power, miss);
  }

  /** Toque na tela, no modo de barras. */
  tap(): void {
    if (this.barClock < TAP_GUARD) return;
    if (this.phase === "power") {
      this.pending = { power: this.powerCursor, miss: 0 };
      this.accuracyZone = 0.26 - 0.18 * this.powerCursor;
      this.barClock = 0;
      this.setPhase("accuracy");
    } else if (this.phase === "accuracy" && this.pending) {
      const error = this.accuracyCursor - 0.5;
      const half = this.accuracyZone / 2;
      const miss = Math.abs(error) <= half ? 0 : (Math.sign(error) * (Math.abs(error) - half)) / (0.5 - half);
      this.startRun(this.pending.power, miss);
    }
  }

  update(frameDelta: number): void {
    // tela de 60 Hz oscila um pouco em volta de 1/60: alinhar evita um quadro com dois passos e outro com nenhum
    const isSteady = Math.abs(frameDelta - FIXED_STEP) < 0.0025;
    const real = isSteady ? FIXED_STEP : Math.min(MAX_FRAME_DELTA, frameDelta);
    if (this.phase === "power" || this.phase === "accuracy") this.moveBars(real);
    if (this.slowTimer > 0) {
      this.slowTimer -= real;
      if (this.slowTimer <= 0) this.timeScale = 1;
    }
    this.accumulator += real * this.timeScale;
    while (this.accumulator >= FIXED_STEP - 1e-9) {
      this.accumulator -= FIXED_STEP;
      this.tick();
    }
    const t = this.accumulator / FIXED_STEP;
    const { position } = this.ball;
    this.drawn.x = this.previous.x + (position.x - this.previous.x) * t;
    this.drawn.y = this.previous.y + (position.y - this.previous.y) * t;
    this.drawn.z = this.previous.z + (position.z - this.previous.z) * t;
    if (this.phase === "done") {
      this.restTimer -= real;
      if (this.restTimer <= 0) this.resetShot();
    }
  }

  private moveBars(delta: number): void {
    this.barClock += delta;
    if (this.phase === "power") this.powerCursor = triangleWave(this.barClock / 0.8);
    else this.accuracyCursor = triangleWave(this.barClock * (1.15 + 1.1 * (this.pending?.power ?? 0)));
  }

  private setPhase(phase: Phase): void {
    this.phase = phase;
    this.emit({ type: "phase", phase });
  }

  private startRun(power: number, miss: number): void {
    this.pending = { power: clamp(power, 0, 1), miss: clamp(miss, -1, 1) };
    this.runTimer = this.kickerBody ? this.kickerBody.startRun() : 0.12;
    this.setPhase("run");
  }

  private speedFor(power: number): number {
    return this.readConfig().mode === "freekick" ? 20 + power * 15 : 14 + power * 21;
  }

  private spinFor(curve: number, dip: number, power: number): Vec {
    const scale = 0.6 + 0.6 * power;
    return vec(-dip * 42 * scale, curve * 48 * scale, 0);
  }

  private launch(power: number, miss: number): void {
    const { ball, aim, wall, tuning } = this;
    const { mode, level } = this.readConfig();
    const size = Math.abs(miss);
    const speed = this.speedFor(power) * (1 - size * 0.12);
    let spin = this.spinFor(aim.curve, 0, power);
    let solution = solveAim(ball.position, speed, spin, aim, tuning);
    let dip = 0;
    if (wall.isOn && aim.y >= 1.75 && !this.clearsWall(speed, solution, spin)) {
      // mira atrás da barreira: põe efeito por cima (folha seca) até a bola passar
      for (const amount of [0.35, 0.6, 0.85, 1.1]) {
        const dipSpin = this.spinFor(aim.curve, amount, power);
        const dipSolution = solveAim(ball.position, speed, dipSpin, aim, tuning);
        if (!this.clearsWall(speed, dipSolution, dipSpin)) continue;
        spin = dipSpin;
        solution = dipSolution;
        dip = amount;
        break;
      }
    }
    const isKnuckle = aim.curve === 0 && dip === 0 && power > 0.7;
    const yaw = solution.yaw + miss * 0.2 + gaussian() * 0.003;
    const pitch = solution.pitch + size * (miss > 0 ? 0.1 : -0.04) + gaussian() * 0.003;
    ball.velocity = launchVelocity(speed, yaw, pitch);
    ball.spin = spin;
    ball.time = 0;
    ball.knuckle = isKnuckle
      ? {
          strength: 1.6 + Math.random() * 1.6,
          frequency: 7 + Math.random() * 10,
          phaseX: Math.random() * 6,
          phaseY: Math.random() * 6,
        }
      : null;
    this.flags = newFlags();
    this.isPerfect = size === 0;
    const curveText = aim.curve > 0.2 ? "curva para a esquerda" : aim.curve < -0.2 ? "curva para a direita" : "";
    const style = isKnuckle ? "chapada" : [curveText, dip ? "folha seca" : ""].filter(Boolean).join(" e ") || "reta";
    this.keeper.read(ball, mode, level, tuning);
    this.setPhase("flight");
    this.emit({
      type: "kick",
      speed,
      power,
      grade: size === 0 ? "PERFEITO!" : size < 0.35 ? "BOM" : "RUIM",
      info: `${Math.round(speed * 3.6)} km/h · ${style}`,
    });
  }

  private clearsWall(speed: number, solution: { yaw: number; pitch: number }, spin: Vec): boolean {
    const ball = cloneBall(this.ball);
    ball.velocity = launchVelocity(speed, solution.yaw, solution.pitch);
    ball.spin = { ...spin };
    ball.knuckle = null;
    ball.time = 0;
    const reach = 0.21 + BALL_RADIUS;
    for (let i = 0; i < 720; i++) {
      stepBall(ball, 1 / 360, this.tuning);
      const p = ball.position;
      if (p.z <= 0) return true;
      const jump = wallJump(ball.time);
      for (const spot of this.wall.spots) {
        const dx = p.x - spot.x;
        const dz = p.z - spot.z;
        const dy = p.y - clamp(p.y, 0.2 + jump, 1.7 + jump);
        if (dx * dx + dy * dy + dz * dz < reach * reach) return false;
      }
    }
    return true;
  }

  private tick(): void {
    const { ball } = this;
    const { mode, level } = this.readConfig();
    copyVec(this.previous, ball.position);
    if (this.phase === "run") {
      this.runTimer -= FIXED_STEP;
      if (this.runTimer <= 0 && this.pending) {
        const { power, miss } = this.pending;
        this.pending = null;
        this.launch(power, miss);
      }
    }
    const isMoving = this.phase === "flight" || this.phase === "done";
    const move = this.keeper.update(FIXED_STEP, ball.time, isMoving, mode, level);
    if (move) this.keeperBody?.startSave(move, this.keeper.x);
    this.keeperBody?.update(FIXED_STEP, this.keeper.x);
    if (isMoving) {
      const substeps = Math.round(clamp(this.tuning.netSubsteps, 3, 16));
      const delta = FIXED_STEP / substeps;
      for (let i = 0; i < substeps; i++) this.substep(delta, level);
      this.wall.jump = this.wall.isOn ? wallJump(ball.time) : 0;
      if (this.phase === "flight") this.checkEnd();
    }
  }

  private substep(delta: number, level: KeeperLevel): void {
    const { ball, flags, net } = this;
    const p = ball.position;
    if (this.isCaught && this.keeperBody) {
      const { hands } = this.keeperBody;
      copyVec(p, vec(hands.x, Math.max(BALL_RADIUS, hands.y), hands.z + 0.12));
      ball.velocity = vec();
      ball.time += delta;
      net.step(delta, null, 1);
      return;
    }
    const before = { ...copyVec(vec(), p) };
    const bounce = stepBall(ball, delta, this.tuning);
    if (bounce > 1.6) this.emit({ type: "bounce", speed: bounce, position: { ...p } });
    if (before.z >= 0 && p.z < 0) {
      // por onde a bola cruzou a linha: só entre as traves e abaixo do travessão vale gol
      const t = before.z / (before.z - p.z);
      const x = before.x + (p.x - before.x) * t;
      const y = before.y + (p.y - before.y) * t;
      flags.isInsideMouth = Math.abs(x) < GOAL_HALF_WIDTH && y < GOAL_HEIGHT;
    }
    for (const bar of FRAME) {
      const hit = collideCapsule(ball, bar);
      if (hit < 0.5) continue;
      if (!flags.hasHitPost || hit > 3) this.emit({ type: "post", speed: hit, position: { ...p } });
      flags.hasHitPost = true;
    }
    if (this.wall.isOn) {
      for (const spot of this.wall.spots) {
        const body: Capsule = {
          a: vec(spot.x, 0.2 + this.wall.jump, spot.z),
          b: vec(spot.x, 1.7 + this.wall.jump, spot.z),
          radius: 0.21,
          restitution: 0.3,
        };
        const hit = collideCapsule(ball, body);
        if (hit < 0.5) continue;
        if (!flags.hasHitWall) this.emit({ type: "wall", speed: hit, position: { ...p } });
        flags.hasHitWall = true;
      }
    }
    this.hitKeeper(level);
    if (p.z < BOARD_Z + BALL_RADIUS && ball.velocity.z < 0) {
      p.z = BOARD_Z + BALL_RADIUS;
      ball.velocity.z *= -0.4;
    }
    const arrival = lengthOf(ball.velocity);
    const side = flags.isInsideMouth ? 1 : -1;
    const isTouching = net.step(delta, flags.isInsideMouth === null && p.z > 0 ? null : ball, side);
    if (isTouching) {
      ball.knuckle = null;
      const keep = Math.max(0, 1 - 6 * delta);
      ball.spin.x *= keep;
      ball.spin.y *= keep;
      ball.spin.z *= keep;
      if (!flags.hasHitNet) {
        flags.hasHitNet = true;
        this.emit({ type: "net", speed: arrival, position: { ...p } });
      }
    }
    if (flags.isGoal && flags.hasHitNet) slowInsideGoal(ball, delta);
    if (!flags.isGoal && flags.isInsideMouth && p.z < -BALL_RADIUS) this.score(arrival);
  }

  private hitKeeper(level: KeeperLevel): void {
    const body = this.keeperBody;
    if (!body || Math.abs(this.ball.position.z) > 2) return;
    const { ball, flags } = this;
    for (const part of body.parts) {
      const v = ball.velocity;
      const relative = Math.hypot(v.x - body.speedX, v.y - body.speedY, v.z);
      const hit = collideCapsule(ball, part, body.speedX, body.speedY);
      if (hit < 0.3) continue;
      if (!flags.hasHitKeeper) this.emit({ type: "save", speed: relative, position: { ...ball.position } });
      flags.hasHitKeeper = true;
      if (part.isGlove && relative < skillOf(level).catchSpeed && !flags.isGoal) {
        this.isCaught = true;
        return;
      }
    }
  }

  private score(speed: number): void {
    const { ball, flags } = this;
    flags.isGoal = true;
    const isTopCorner = Math.abs(ball.position.x) > 2.5 && ball.position.y > 1.6;
    const detail = flags.hasHitPost
      ? "Bateu na trave e entrou!"
      : flags.hasHitKeeper
        ? "Passou pelo goleiro!"
        : isTopCorner
          ? "No ângulo!"
          : "";
    if (this.readConfig().hasSlowMotion && (this.isPerfect || isTopCorner)) {
      this.timeScale = 0.35;
      this.slowTimer = 0.5;
    }
    this.emit({ type: "goal", speed, isTopCorner, isPerfect: this.isPerfect, detail });
    this.finish("GOL!", detail, true);
  }

  private checkEnd(): void {
    const { ball, flags } = this;
    const p = ball.position;
    const isFar = p.z < -4.5 || p.z > 40 || Math.abs(p.x) > 26;
    const hasStopped = lengthOf(ball.velocity) < 0.35 && p.y < BALL_RADIUS + 0.01;
    // rebateu e está voltando para o campo: acabou, não espera a bola parar de rolar
    this.awayTime = p.z > 0 && ball.velocity.z > -0.6 && ball.time > 0.15 ? this.awayTime + FIXED_STEP : 0;
    const isWide = p.z < -0.5 && !flags.isInsideMouth;
    const isOver = (this.isCaught && ball.time > 0.6) || isFar || hasStopped || this.awayTime > 0.45 || ball.time > 5 || (isWide && ball.time > 0.9);
    if (!isOver) return;
    if (this.isCaught) this.finish("DEFENDEU!", "O goleiro encaixou.", false);
    else if (flags.hasHitKeeper) this.finish("DEFENDEU!", "O goleiro espalmou.", false);
    else if (flags.hasHitPost) this.finish("NA TRAVE!", "Foi por pouco.", false);
    else if (flags.hasHitWall) this.finish("NA BARREIRA!", "Mire mais alto ou dê mais curva.", false);
    else this.finish("PRA FORA!", p.y > GOAL_HEIGHT ? "Subiu demais." : "Abriu demais.", false);
  }

  private finish(title: string, detail: string, isGoal: boolean): void {
    this.restTimer = isGoal ? 2.9 : 1.9;
    this.setPhase("done");
    this.emit({ type: "result", title, detail, isGoal });
  }
}

function wallJump(time: number): number {
  const t = time - 0.12;
  return t > 0 && t < 0.45 ? 0.32 * Math.sin((Math.PI * t) / 0.45) : 0;
}
