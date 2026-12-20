import * as THREE from "three";
import { GRAVITY, KEEPER_Z } from "../constants";
import { clamp, vec } from "../math";
import type { SaveMove } from "../engine/keeper-brain";
import type { KeeperBody, KeeperPart } from "../engine/shot-engine";
import type { KeeperLevel } from "../store/game-store";
import { Character } from "./character";
import { KEEPER_LOOKS } from "./looks";
import { createMannequinMaterial } from "./mannequin";

interface ClipFrame {
  time: number;
  handX: number;
  handY: number;
}

interface ClipMeasure {
  frames: ClipFrame[];
  start: number;
}

/** Até que segundo de cada movimento as mãos ainda estão indo para a bola. */
const SAVE_CLIPS: Record<string, number> = { gk_dive: 1.5, gk_block: 1.1, gk_catch: 0.5 };
const FPS = 30;

/** Goleiro: escolhe a defesa, ajusta o ritmo para chegar junto com a bola e dá à física as cápsulas do corpo. */
export class KeeperAnimator implements KeeperBody {
  readonly parts: KeeperPart[] = [];
  readonly hands = vec();
  speedX = 0;
  speedY = 0;
  isSaving = false;
  readonly character: Character;

  private readonly clips = new Map<string, ClipMeasure>();
  private readonly segments: { part: KeeperPart; from: string; to: string }[] = [];
  private readonly materials = new Map<KeeperLevel, THREE.Material>();
  private readonly probe = new THREE.Vector3();
  private readonly lastHip = new THREE.Vector3();
  private readonly offset = { x: 0, y: 0 };
  private mirror = 1;
  private startX = 0;
  private clock = 0;
  private saveTime = 1;

  constructor(rig: THREE.Object3D, clips: readonly THREE.AnimationClip[], private level: KeeperLevel) {
    this.character = new Character(rig, clips, KEEPER_LOOKS[level], { handScale: 1.45 });
    this.materials.set(level, this.character.mesh.material as THREE.Material);
    this.measureClips(clips);
    for (const side of ["Left", "Right"]) {
      this.addPart(`${side}Arm`, `${side}ForeArm`, 0.06, 0.35);
      this.addPart(`${side}ForeArm`, `${side}Hand`, 0.055, 0.3);
      this.addPart(`${side}Hand`, `${side}HandMiddle1`, 0.085, 0.25, true);
      this.addPart(`${side}UpLeg`, `${side}Leg`, 0.085, 0.45);
      this.addPart(`${side}Leg`, `${side}Foot`, 0.065, 0.45);
      this.addPart(`${side}Foot`, `${side}ToeBase`, 0.06, 0.45);
    }
    this.addPart("Hips", "Spine2", 0.17, 0.4);
    this.addPart("Head", "Head", 0.12, 0.45);
    this.reset();
  }

  /** Troca a roupa do goleiro conforme o nível, com geometria nova (a cor é por vértice). */
  setLevel(level: KeeperLevel, rig: THREE.Object3D): void {
    if (level === this.level) return;
    this.level = level;
    const donor = new Character(rig, [], KEEPER_LOOKS[level], { handScale: 1.45 });
    const { mesh } = this.character;
    mesh.geometry.dispose();
    mesh.geometry = donor.mesh.geometry;
    (donor.mesh.material as THREE.Material).dispose();
    const material = this.materials.get(level) ?? createMannequinMaterial(KEEPER_LOOKS[level]);
    this.materials.set(level, material);
    mesh.material = material;
  }

  reset(): void {
    this.isSaving = false;
    this.mirror = 1;
    this.offset.x = 0;
    this.offset.y = 0;
    this.character.play("gk_idle", { fade: 0, at: Math.random() * 2 });
  }

  startSave(move: SaveMove, x: number): void {
    let best: { cost: number; name: string; mirror: number; frame: ClipFrame; dx: number; dy: number; speed: number } | null = null;
    for (const [name, limit] of Object.entries(SAVE_CLIPS)) {
      const clip = this.clips.get(name);
      if (!clip) continue;
      for (const mirror of [1, -1]) {
        for (const frame of clip.frames) {
          if (frame.time < clip.start + 0.1 || frame.time > limit) continue;
          const dx = move.hand.x - (x + mirror * frame.handX);
          const dy = move.hand.y - frame.handY;
          const speed = (frame.time - clip.start) / move.duration;
          const cost = Math.abs(dy) * 1.2 + Math.abs(dx) + Math.max(0, speed - 2.6) * 0.8 + Math.max(0, 0.7 - speed) * 0.5;
          if (!best || cost < best.cost) best = { cost, name, mirror, frame, dx, dy, speed: clamp(speed, 0.7, 2.6) };
        }
      }
    }
    if (!best) return;
    const start = this.clips.get(best.name)?.start ?? 0;
    this.mirror = best.mirror;
    this.startX = x;
    this.clock = 0;
    this.saveTime = (best.frame.time - start) / best.speed;
    this.offset.x = best.dx;
    this.offset.y = clamp(best.dy, -0.2, 1.1);
    this.isSaving = true;
    this.character.play(best.name, { fade: 0.06, isOnce: true, speed: best.speed, at: start });
  }

  update(delta: number, x: number): void {
    const { holder, mixer } = this.character;
    mixer.update(delta);
    let dx = 0;
    let dy = 0;
    let stretch = 1;
    if (this.isSaving) {
      this.clock += delta;
      const t = this.clock / this.saveTime;
      const eased = 1 - (1 - clamp(t, 0, 1)) ** 2;
      dx = this.offset.x * eased;
      dy = this.offset.y * eased;
      if (t > 1) {
        // o impulso sobe até a hora da defesa e depois a gravidade traz de volta
        const after = (t - 1) * this.saveTime;
        dy = this.offset.y > 0 ? Math.max(0, this.offset.y - 0.5 * GRAVITY * after * after) : this.offset.y * Math.max(0, 1 - after / 0.25);
      }
      // encolhe na saída, estica no ar e amassa na queda: pouco, só para dar peso
      if (t < 0.25) stretch = 1 - 0.05 * Math.sin((t / 0.25) * Math.PI);
      else if (t < 1.2) stretch = 1 + 0.045 * Math.sin(((t - 0.25) / 0.95) * Math.PI);
    }
    holder.position.set((this.isSaving ? this.startX : x) + dx, dy, KEEPER_Z);
    holder.scale.set(this.mirror / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
    holder.updateMatrixWorld(true);
    for (const { part, from, to } of this.segments) {
      this.character.position(from, this.probe);
      part.a.x = this.probe.x;
      part.a.y = this.probe.y;
      part.a.z = this.probe.z;
      this.character.position(to, this.probe);
      part.b.x = this.probe.x;
      part.b.y = this.probe.y;
      part.b.z = this.probe.z;
    }
    const left = this.character.position("LeftHandMiddle1", this.probe);
    const { hands } = this;
    hands.x = left.x / 2;
    hands.y = left.y / 2;
    hands.z = left.z / 2;
    const right = this.character.position("RightHandMiddle1", this.probe);
    hands.x += right.x / 2;
    hands.y += right.y / 2;
    hands.z += right.z / 2;
    const hip = this.character.position("Hips", this.probe);
    if (delta > 0) {
      this.speedX = clamp((hip.x - this.lastHip.x) / delta, -9, 9);
      this.speedY = clamp((hip.y - this.lastHip.y) / delta, -6, 6);
    }
    this.lastHip.copy(hip);
  }

  dispose(): void {
    for (const material of this.materials.values()) material.dispose();
    this.character.dispose();
  }

  private addPart(from: string, to: string, radius: number, restitution: number, isGlove = false): void {
    const part: KeeperPart = { a: vec(), b: vec(), radius, restitution, isGlove };
    this.parts.push(part);
    this.segments.push({ part, from, to });
  }

  /** Mede, uma vez ao carregar, por onde as mãos passam em cada defesa. */
  private measureClips(clips: readonly THREE.AnimationClip[]): void {
    const { character } = this;
    const left = new THREE.Vector3();
    const right = new THREE.Vector3();
    const hip = new THREE.Vector3();
    for (const name of Object.keys(SAVE_CLIPS)) {
      const clip = clips.find((item) => item.name === name);
      if (!clip) continue;
      character.mixer.stopAllAction();
      character.play(name, { fade: 0, isOnce: true });
      const frames: ClipFrame[] = [];
      let start = -1;
      let origin: THREE.Vector3 | null = null;
      for (let i = 0; i <= Math.round(clip.duration * FPS); i++) {
        character.mixer.setTime(Math.min(i / FPS, clip.duration - 0.001));
        character.holder.updateMatrixWorld(true);
        character.position("LeftHand", left);
        character.position("RightHand", right);
        left.add(right).multiplyScalar(0.5);
        character.position("Hips", hip);
        origin ??= left.clone().add(hip);
        if (start < 0 && origin.distanceTo(left.clone().add(hip)) > 0.14) start = Math.max(0, i - 3) / FPS;
        frames.push({ time: i / FPS, handX: left.x, handY: left.y });
      }
      this.clips.set(name, { frames, start: Math.max(0, start) });
    }
    character.mixer.stopAllAction();
    character.mixer.setTime(0);
  }
}
