import * as THREE from "three";
import type { Vec } from "../math";
import { Character } from "./character";
import { WALL_LOOK } from "./looks";

/** Barreira: quatro manequins iguais, dividindo a mesma malha. */
export class WallAnimator {
  readonly group = new THREE.Group();
  private readonly players: Character[] = [];

  constructor(rig: THREE.Object3D, clips: readonly THREE.AnimationClip[]) {
    for (let i = 0; i < 4; i++) {
      const player = new Character(rig, clips, WALL_LOOK, { share: this.players[0] ?? null });
      player.play("idle", { fade: 0, at: i * 1.7 });
      player.holder.scale.setScalar([1, 1.03, 0.98, 1.01][i]);
      this.players.push(player);
      this.group.add(player.holder);
    }
    this.group.visible = false;
  }

  place(isOn: boolean, spots: readonly Vec[], ball: Vec): void {
    this.group.visible = isOn;
    spots.forEach((spot, i) => {
      this.players[i].holder.position.set(spot.x, 0, spot.z);
      this.players[i].holder.rotation.set(0, Math.atan2(ball.x - spot.x, ball.z - spot.z), 0);
    });
  }

  update(delta: number, jump: number): void {
    if (!this.group.visible) return;
    for (const player of this.players) {
      player.holder.position.y = jump;
      player.mixer.update(delta * 0.5);
    }
  }

  dispose(): void {
    for (const player of this.players) player.dispose();
  }
}
