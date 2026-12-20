import * as THREE from "three";
import { BALL_RADIUS, GOAL_HALF_WIDTH, GOAL_HEIGHT } from "../constants";
import { clamp, damp, type Vec } from "../math";
import type { ShotMode } from "../store/game-store";

/** Como nos jogos de console: em pé a tela é estreita, então a abertura parte da largura. */
const HORIZONTAL_FOV = THREE.MathUtils.degToRad(52);
const SHAKE_TIME = 0.075;

export interface CameraView {
  mode: ShotMode;
  kickSpot: Vec;
  ball: Vec;
  isMoving: boolean;
  isGoal: boolean;
}

/**
 * Câmera de transmissão: baixa atrás da bola na mira; acompanha o chute; no gol desliza para o alto e de lado, porque
 * de frente a rede afundada parece a mesma grade de sempre.
 */
export class CameraRig {
  private readonly position = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private readonly wantedPosition = new THREE.Vector3();
  private readonly wantedLook = new THREE.Vector3();
  private readonly towardBall = new THREE.Vector3();
  private fov = 50;
  private shakeTimer = 0;
  private shakeSize = 0;
  private goalSide = 0;
  private impactX = 0;
  private impactY = 1;

  /** Tranco curto (50 a 80 ms), proporcional ao impacto. */
  shake(strength: number): void {
    this.shakeTimer = SHAKE_TIME;
    this.shakeSize = clamp(strength, 0, 1) * 0.055;
  }

  update(camera: THREE.PerspectiveCamera, view: CameraView, delta: number, shouldSnap: boolean): void {
    const fov = this.frame(camera, view);
    if (shouldSnap) {
      this.position.copy(this.wantedPosition);
      this.look.copy(this.wantedLook);
      this.fov = fov;
    } else {
      this.position.lerp(this.wantedPosition, damp(view.isGoal ? 7.5 : view.isMoving ? 4 : 2.4, delta));
      this.look.lerp(this.wantedLook, damp(view.isGoal ? 10 : 6, delta));
      this.fov += (fov - this.fov) * damp(view.isGoal ? 7 : 3, delta);
    }
    camera.position.copy(this.position);
    if (this.shakeTimer > 0) {
      this.shakeTimer -= delta;
      const size = this.shakeSize * Math.max(0, this.shakeTimer / SHAKE_TIME);
      camera.position.x += (Math.random() - 0.5) * 2 * size;
      camera.position.y += (Math.random() - 0.5) * 2 * size;
    }
    camera.lookAt(this.look);
    if (Math.abs(camera.fov - this.fov) > 0.01) {
      camera.fov = this.fov;
      camera.updateProjectionMatrix();
    }
  }

  private frame(camera: THREE.PerspectiveCamera, view: CameraView): number {
    const { kickSpot, ball } = view;
    const { aspect } = camera;
    const isTall = aspect < 1;
    const baseFov = clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(HORIZONTAL_FOV / 2) / aspect)), 28, 62);
    if (view.isGoal) {
      // o enquadramento fica preso no ponto do impacto: a bola cai, a rede continua no quadro balançando
      if (!this.goalSide) {
        this.goalSide = ball.x >= 0 ? -1 : 1;
        this.impactX = clamp(ball.x, -3.1, 3.1);
        this.impactY = clamp(ball.y, 0.6, 1.9);
      }
      const { goalSide: side, impactX, impactY } = this;
      this.wantedPosition.set(impactX + side * 4.3, 3, isTall ? 3.3 : 2.4);
      this.wantedLook.set(impactX + side * 0.25 + clamp(ball.x - impactX, -1.5, 1.5) * 0.35, impactY * 0.55 + 0.45, -1.9);
      return isTall ? 46 : 40;
    }
    this.goalSide = 0;
    const back = this.towardBall.set(kickSpot.x, 0, kickSpot.z).normalize();
    const distance = isTall ? 6.9 : 8.6;
    const isFreekick = view.mode === "freekick";
    const height = isTall ? 2.35 : isFreekick ? 2.9 : 2.3;
    const { wantedPosition, wantedLook } = this;
    wantedPosition.set(kickSpot.x, height, kickSpot.z).addScaledVector(back, distance);
    // um passo à direita: o batedor, que vem da esquerda, não tapa a bola
    const aside = isFreekick ? 0.75 : 0.55;
    wantedPosition.x += back.z * aside;
    wantedPosition.z -= back.x * aside;
    const downToBall = -Math.atan2(height - BALL_RADIUS, distance);
    let fov = baseFov;
    let yaw: number;
    let pitch: number;
    const yawTo = (x: number, z: number) => Math.atan2(x - wantedPosition.x, wantedPosition.z - z);
    if (isFreekick) {
      // na largura cabem a bola e as duas traves; na altura, bola a 80% da tela e travessão a 22%
      const yaws = [yawTo(-GOAL_HALF_WIDTH - 0.4, 0), yawTo(GOAL_HALF_WIDTH + 0.4, 0), yawTo(kickSpot.x, kickSpot.z)];
      const min = Math.min(...yaws);
      const max = Math.max(...yaws);
      yaw = (min + max) / 2;
      const upToBar = Math.atan2(GOAL_HEIGHT - height, Math.hypot(wantedPosition.x, wantedPosition.z));
      const widthFov = 2 * Math.atan(Math.tan(((max - min) / 2) * 1.22) / aspect);
      fov = clamp(THREE.MathUtils.radToDeg(Math.max((upToBar - downToBall) / 0.58, widthFov)), 26, baseFov);
      pitch = downToBall + 0.3 * THREE.MathUtils.degToRad(fov);
    } else {
      yaw = yawTo(0, 0);
      pitch = downToBall + 0.275 * THREE.MathUtils.degToRad(fov);
    }
    wantedLook.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(10).add(wantedPosition);
    if (view.isMoving) {
      // a câmera avança, sobe e abre para o lado oposto ao da bola: quando ela chega na rede, o bolso já aparece de 3/4
      const progress = clamp(1 - ball.z / kickSpot.z, 0, 1);
      wantedPosition.addScaledVector(back, -progress * (distance + kickSpot.z * 0.42));
      wantedPosition.x -= Math.sign(ball.x) * Math.min(1, Math.abs(ball.x)) * progress * 3;
      wantedPosition.y += progress * 0.8;
      wantedLook.lerp(this.towardBall.set(isFreekick ? ball.x * 0.45 : ball.x, Math.max(0.8, ball.y), isFreekick ? ball.z * 0.5 : ball.z), 0.3 + progress * 0.35);
    }
    return fov;
  }
}
