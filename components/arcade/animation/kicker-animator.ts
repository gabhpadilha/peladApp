import * as THREE from "three";
import { damp, type Vec } from "../math";
import type { KickerBody } from "../engine/shot-engine";
import type { ShotMode } from "../store/game-store";
import { Character } from "./character";
import kickerClips from "./kicker-clips.json";
import { KICKER_LOOK } from "./looks";

type KickName = keyof typeof kickerClips.clipes;

/** Os chutes têm de 3 a 5 passos; um pouco mais rápidos, para não demorar. */
const KICK_SPEED = 1.2;
/** Enquanto o jogador mira, o batedor espera mais aberto à esquerda: não fica na frente do dedo nem da bola. */
const WAIT_ASIDE = 0.55;
const UP = new THREE.Vector3(0, 1, 0);

/** Batedor: escolhe o chute pelo canto e pela curva e avisa em quanto tempo o pé encosta na bola. */
export class KickerAnimator implements KickerBody {
  readonly character: Character;
  private readonly target = new THREE.Vector3();
  private targetYaw = 0;
  private isWaiting = true;
  private readonly spot = new THREE.Vector3();

  constructor(
    rig: THREE.Object3D,
    clips: readonly THREE.AnimationClip[],
    private readonly aim: { x: number; curve: number },
    private readonly readMode: () => ShotMode,
  ) {
    this.character = new Character(rig, clips, KICKER_LOOK);
  }

  place(spot: Vec): void {
    this.spot.set(spot.x, 0, spot.z);
    this.isWaiting = true;
    this.pickSpot();
    const { holder } = this.character;
    holder.position.copy(this.target);
    holder.rotation.set(0, this.targetYaw, 0);
    this.character.play("idle", { fade: 0, at: Math.random() * 3 });
  }

  startRun(): number {
    const name = this.kickName();
    const { holder } = this.character;
    holder.position.copy(this.spot);
    holder.rotation.set(0, this.goalYaw(), 0);
    this.isWaiting = false;
    this.character.play(name, { fade: 0.14, isOnce: true, speed: KICK_SPEED });
    return kickerClips.clipes[name].contato_s / KICK_SPEED;
  }

  update(delta: number): void {
    const { holder, mixer } = this.character;
    if (this.isWaiting) {
      this.pickSpot();
      const t = damp(5, delta);
      holder.position.lerp(this.target, t);
      const turn = this.targetYaw - holder.rotation.y;
      holder.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * t;
    }
    mixer.update(delta);
  }

  dispose(): void {
    this.character.dispose();
  }

  private kickName(): KickName {
    if (this.readMode() === "freekick") return Math.abs(this.aim.curve) < 0.2 ? "fk_power" : "fk_curl";
    if (this.aim.x < -1.1) return "pen_left";
    return this.aim.x > 1.1 ? "pen_right" : "pen_center_power";
  }

  private goalYaw(): number {
    return Math.atan2(-this.spot.x, -this.spot.z);
  }

  private pickSpot(): void {
    const { idle_raiz: root } = kickerClips.clipes[this.kickName()];
    const yaw = this.goalYaw();
    // "direita" do clipe é o -X dele
    this.target.set(-(root.direita - WAIT_ASIDE), 0, root.frente).applyAxisAngle(UP, yaw).add(this.spot);
    this.targetYaw = yaw - THREE.MathUtils.degToRad(root.gira_graus);
  }
}
