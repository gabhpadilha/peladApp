import * as THREE from "three";
import { LIME } from "../constants";
import { vec, type Vec } from "../math";
import { createBall, stepBall, type BallTuning } from "../physics/ball-physics";
import { launchVelocity, solveAim } from "../physics/shot-solver";

const DOTS = 12;
/** Só o começo do caminho: dá a direção sem entregar o ponto do gol. */
const SHOWN_PART = 0.45;

/** Guia pontilhada e discreta enquanto o dedo está na tela; some no chute. */
export class AimGuide extends THREE.InstancedMesh<THREE.SphereGeometry, THREE.MeshBasicMaterial> {
  private readonly matrixHelper = new THREE.Matrix4();

  constructor() {
    super(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.55 }), DOTS);
    this.frustumCulled = false;
    this.visible = false;
  }

  show(from: Vec, target: { x: number; y: number; curve: number }, speed: number, tuning: BallTuning): void {
    const spin = vec(0, target.curve * 48 * 0.9, 0);
    const aim = solveAim(from, speed, spin, target, tuning);
    const ball = createBall();
    ball.position = { x: from.x, y: from.y, z: from.z };
    ball.velocity = launchVelocity(speed, aim.yaw, aim.pitch);
    ball.spin = spin;
    const gap = (from.z * SHOWN_PART) / DOTS;
    let next = from.z - gap * 1.4;
    let shown = 0;
    for (let i = 0; i < 400 && shown < DOTS; i++) {
      stepBall(ball, 1 / 240, tuning);
      if (ball.position.z > next) continue;
      const size = 1 - (shown / DOTS) * 0.75;
      this.matrixHelper.makeScale(size, size, size).setPosition(ball.position.x, ball.position.y, ball.position.z);
      this.setMatrixAt(shown++, this.matrixHelper);
      next -= gap;
    }
    this.count = shown;
    this.instanceMatrix.needsUpdate = true;
    this.visible = shown > 0;
  }

  hide(): void {
    this.visible = false;
  }
}
