import { BALL_RADIUS, GRAVITY } from "../constants";
import { clamp, vec, type Vec } from "../math";
import { cloneBall, createBall, stepBall, type BallState, type BallTuning } from "./ball-physics";

const PREDICTION_STEP = 1 / 360;

export interface PlaneCrossing {
  x: number;
  y: number;
  time: number;
}

/** Velocidade de saída para uma direção: yaw para a direita, pitch para cima, sempre na direção do gol (-z). */
export function launchVelocity(speed: number, yaw: number, pitch: number): Vec {
  return vec(Math.sin(yaw) * Math.cos(pitch) * speed, Math.sin(pitch) * speed, -Math.cos(yaw) * Math.cos(pitch) * speed);
}

/** Onde (e quando) a bola cruza um plano z, sem obstáculos. Nulo se ela parar antes. */
export function predictCrossing(start: BallState, planeZ: number, tuning: BallTuning): PlaneCrossing | null {
  const ball = cloneBall(start);
  ball.knuckle = null;
  ball.time = 0;
  for (let i = 0; i < 360 * 4; i++) {
    stepBall(ball, PREDICTION_STEP, tuning);
    if (ball.position.z <= planeZ) return { x: ball.position.x, y: ball.position.y, time: ball.time };
    const { velocity: v, position: p } = ball;
    if (p.y <= BALL_RADIUS + 1e-4 && v.x * v.x + v.y * v.y + v.z * v.z < 0.04) return null;
  }
  return null;
}

/** Acha a direção para a bola passar no alvo do plano do gol, já contando gravidade, ar e curva. */
export function solveAim(
  from: Vec,
  speed: number,
  spin: Vec,
  target: { x: number; y: number },
  tuning: BallTuning,
): { yaw: number; pitch: number } {
  const distance = Math.hypot(target.x - from.x, from.z);
  const flight = distance / speed;
  let yaw = Math.atan2(target.x - from.x, from.z);
  let pitch = Math.atan((target.y - BALL_RADIUS + 0.6 * GRAVITY * flight * flight) / distance);
  const ball = createBall();
  for (let i = 0; i < 12; i++) {
    ball.position = vec(from.x, from.y, from.z);
    ball.velocity = launchVelocity(speed, yaw, pitch);
    ball.spin = vec(spin.x, spin.y, spin.z);
    const hit = predictCrossing(ball, 0, tuning);
    if (!hit) {
      pitch = Math.min(1, pitch + 0.06);
      continue;
    }
    const errorX = target.x - hit.x;
    const errorY = target.y - hit.y;
    if (Math.abs(errorX) < 0.01 && Math.abs(errorY) < 0.01) break;
    yaw += (errorX / distance) * 0.95;
    pitch = clamp(pitch + (errorY / distance) * 0.95, -0.1, 1);
  }
  return { yaw, pitch };
}
