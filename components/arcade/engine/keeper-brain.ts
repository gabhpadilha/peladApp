import { GOAL_HALF_WIDTH, GOAL_HEIGHT, KEEPER_Z } from "../constants";
import { clamp, damp, lerp, vec } from "../math";
import { cloneBall, type BallState, type BallTuning } from "../physics/ball-physics";
import { predictCrossing } from "../physics/shot-solver";
import type { KeeperLevel, ShotMode } from "../store/game-store";

interface KeeperSkill {
  reaction: number;
  guess: number;
  catchSpeed: number;
  diveSpeed: number;
  jump: number;
  curveReading: number;
}

export interface SaveMove {
  duration: number;
  /** Onde as mãos precisam chegar. */
  hand: { x: number; y: number };
}

/** Do quadril às mãos, com os braços esticados. */
const ARM_REACH = 1.08;

export const skillOf = (level: KeeperLevel): KeeperSkill => ({
  reaction: 0.4 - (level - 50) * 0.006,
  guess: 0.34 + (level - 55) * 0.006,
  catchSpeed: 7 + (level - 50) * 0.25,
  diveSpeed: 4.4 + (level - 50) * 0.05,
  jump: 0.4 + (level - 50) * 0.005,
  curveReading: 0.45 + (level - 50) * 0.01,
});

/** Decide para onde e quando o goleiro vai. O corpo (animação e colisão) fica em `KeeperAnimator`. */
export class KeeperBrain {
  x = 0;
  home = 0;
  isDiving = false;
  private plan: { x: number; y: number; arrival: number; earliest: number } | null = null;
  private clock = 0;

  reset(home: number): void {
    this.home = home;
    this.x = home;
    this.isDiving = false;
    this.plan = null;
  }

  /** Chamado no instante do chute. */
  read(ball: BallState, mode: ShotMode, level: KeeperLevel, tuning: BallTuning, random: () => number = Math.random): void {
    const skill = skillOf(level);
    this.plan = null;
    const atKeeper = predictCrossing(ball, KEEPER_Z, tuning);
    const atLine = predictCrossing(ball, 0, tuning);
    if (!atKeeper || !atLine) return;
    if (Math.abs(atLine.x) > GOAL_HALF_WIDTH + 0.5 || atLine.y > GOAL_HEIGHT + 0.4) return; // vai para fora: só olha
    const ballX = atKeeper.y > GOAL_HEIGHT + 0.2 ? atLine.x : atKeeper.x;
    const ballY = atKeeper.y > GOAL_HEIGHT + 0.2 ? Math.min(atLine.y, GOAL_HEIGHT) : atKeeper.y;
    let target = { x: ballX, y: ballY };
    let earliest = skill.reaction;
    if (mode === "penalty" && atKeeper.time < 0.85) {
      // pênalti: escolhe um canto na hora do chute
      earliest = 0.03;
      const zone = Math.abs(ballX) < 1 ? 0 : Math.sign(ballX);
      let choice = zone;
      if (random() >= skill.guess) {
        if (zone === 0) choice = random() < 0.5 ? -1 : 1;
        else choice = random() < 0.75 ? -zone : 0;
      }
      if (choice !== zone) {
        target =
          choice === 0
            ? { x: 0, y: 0.5 + random() * 0.9 }
            : { x: choice * (1.8 + random() * 1.4), y: 0.3 + random() * 1.4 };
      }
    } else if (mode === "freekick") {
      earliest = skill.reaction + 0.08; // a barreira atrapalha a visão
      const straight = cloneBall(ball);
      straight.spin = vec();
      const plain = predictCrossing(straight, KEEPER_Z, tuning);
      if (plain) {
        target = { x: lerp(plain.x, ballX, skill.curveReading), y: lerp(plain.y, ballY, skill.curveReading) };
      }
    }
    this.plan = { ...target, arrival: atKeeper.time, earliest };
  }

  /** Anda um passo e devolve a defesa no instante em que ela começa. */
  update(delta: number, ballTime: number, isFlying: boolean, mode: ShotMode, level: KeeperLevel): SaveMove | null {
    this.clock += delta;
    if (this.isDiving) return null;
    if (!isFlying) {
      this.x = lerp(this.x, this.home + Math.sin(this.clock * 1.3) * 0.15, damp(3, delta));
      return null;
    }
    const plan = this.plan;
    if (!plan) return null;
    const skill = skillOf(level);
    const move = this.moveFor(plan, skill);
    const start = Math.max(plan.earliest, plan.arrival - move.duration);
    if (mode === "freekick" && ballTime > skill.reaction && ballTime < start - 0.12) {
      const direction = Math.sign(plan.x - this.x);
      const goal = plan.x - direction * 1.1;
      if (Math.sign(goal - this.x) === direction) this.x += clamp(goal - this.x, -2.4 * delta, 2.4 * delta);
    }
    if (ballTime < start) return null;
    this.isDiving = true;
    return { ...move, duration: Math.max(0.12, Math.min(move.duration, plan.arrival - ballTime)) };
  }

  private moveFor(target: { x: number; y: number }, skill: KeeperSkill): SaveMove {
    const offset = target.x - this.x;
    if (Math.abs(offset) < 0.65 && target.y < 1.3) return { duration: 0.2, hand: { x: target.x, y: target.y } };
    if (Math.abs(offset) < 0.85) return { duration: 0.3, hand: { x: target.x, y: Math.min(target.y, 2.03 + skill.jump) } };
    const tilt = clamp(Math.atan2(offset, target.y - 0.75), -1.7, 1.7);
    let hipX = target.x - ARM_REACH * Math.sin(tilt);
    const hipY = clamp(target.y - ARM_REACH * Math.cos(tilt), 0.3, 0.75 + skill.jump);
    const distance = Math.abs(hipX - this.x);
    const duration = clamp(distance / skill.diveSpeed, 0.28, 0.6);
    const limit = skill.diveSpeed * duration;
    if (distance > limit) hipX = this.x + Math.sign(hipX - this.x) * limit; // não chega: vai até onde dá
    return { duration, hand: { x: hipX + ARM_REACH * Math.sin(tilt), y: hipY + ARM_REACH * Math.cos(tilt) } };
  }
}
