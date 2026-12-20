import * as THREE from "three";
import { KeeperAnimator } from "../animation/keeper-animator";
import { KickerAnimator } from "../animation/kicker-animator";
import { WallAnimator } from "../animation/wall-animator";
import { StadiumAudio } from "../audio/stadium-audio";
import { SwipeController, type Swipe, type SwipePoint } from "../input/swipe-controller";
import { clamp, lengthOf } from "../math";
import { NetMesh } from "../net/net-mesh";
import { AimGuide } from "../scene/aim-guide";
import { BallMesh } from "../scene/ball-mesh";
import { CameraRig } from "../scene/camera-rig";
import { createPitch, GoalFrame, type GrassTextures } from "../scene/pitch";
import { Stadium } from "../scene/stadium";
import { tuning, useGameStore, type KeeperLevel, type QualityLevel } from "../store/game-store";
import { ShotEffects } from "../vfx/shot-effects";
import { ShotEngine, type GameEvent } from "./shot-engine";

interface AnimatedModel {
  scene: THREE.Object3D;
  animations: THREE.AnimationClip[];
}

export interface ArcadeAssets {
  moves: AnimatedModel;
  kicks: AnimatedModel;
  grass: GrassTextures;
}

/** Elementos da tela que o jogo mexe a cada quadro, sem passar pelo React. */
export interface HudElements {
  power: HTMLElement | null;
  accuracy: HTMLElement | null;
  zone: HTMLElement | null;
}

const store = useGameStore;

/** Junta física, bonecos, estádio, câmera, partículas e som. O React só monta, entrega o quadro e desmonta. */
export class ArcadeWorld {
  readonly scene = new THREE.Group();
  readonly engine: ShotEngine;
  readonly hud: HudElements = { power: null, accuracy: null, zone: null };
  readonly audio = new StadiumAudio();
  private readonly camera = new CameraRig();
  private readonly stadium = new Stadium();
  private readonly goal = new GoalFrame();
  private readonly ball = new BallMesh();
  private readonly guide = new AimGuide();
  private readonly effects = new ShotEffects();
  private readonly netMesh: NetMesh;
  private readonly keeper: KeeperAnimator;
  private readonly kicker: KickerAnimator;
  private readonly wall: WallAnimator;
  private readonly rig: THREE.Object3D;
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly projected = new THREE.Vector3();
  private readonly cleanups: (() => void)[] = [];
  private view: THREE.PerspectiveCamera | null = null;
  private size = { width: 1, height: 1 };
  private shouldSnap = true;
  private clock = 0;
  private heat = 0;
  private gloveClock = 0;

  constructor(assets: ArcadeAssets) {
    this.engine = new ShotEngine(
      tuning,
      () => {
        const { mode, level, control, hasSlowMotion } = store.getState();
        return { mode, level, control, hasSlowMotion };
      },
      (event) => this.handleEvent(event),
    );
    const { engine } = this;
    this.rig = assets.moves.scene;
    const { level } = store.getState();
    const idle = assets.moves.animations.filter((clip) => clip.name === "idle");
    this.keeper = new KeeperAnimator(this.rig, assets.moves.animations.filter((clip) => clip.name.startsWith("gk_")), level);
    this.kicker = new KickerAnimator(
      this.rig,
      [...idle, ...assets.kicks.animations.filter((clip) => clip.name !== "idle")],
      engine.aim,
      () => store.getState().mode,
    );
    this.wall = new WallAnimator(this.rig, idle);
    this.netMesh = new NetMesh(engine.net);
    this.netMesh.setLight(this.stadium.key.position.clone().sub(this.stadium.key.target.position).normalize());
    engine.keeperBody = this.keeper;
    this.scene.add(
      this.stadium,
      createPitch(assets.grass, 8),
      this.goal,
      this.netMesh,
      this.ball,
      this.guide,
      this.keeper.character.holder,
      this.kicker.character.holder,
      this.wall.group,
      this.effects,
    );
    this.applyKicker(store.getState().hasKicker);
    this.applyQuality(store.getState().quality);
  }

  /** Liga o gesto, o som e as opções da tela. Tudo é desligado no `dispose`. */
  connect(element: HTMLElement): void {
    const swipe = new SwipeController(element, {
      canStart: () => this.engine.phase === "aim",
      onTouch: () => this.audio.unlock(),
      onTap: () => this.engine.tap(),
      onMove: (gesture, points) => this.previewSwipe(gesture, points),
      onRelease: (gesture) => this.releaseSwipe(gesture),
      onCancel: () => this.guide.hide(),
    });
    const unsubscribe = store.subscribe((state, previous) => {
      if (state.level !== previous.level) this.keeper.setLevel(state.level, this.rig);
      if (state.hasKicker !== previous.hasKicker) this.applyKicker(state.hasKicker);
      if (state.quality !== previous.quality) this.applyQuality(state.quality);
      if (state.hasSound !== previous.hasSound) this.audio.setEnabled(state.hasSound);
      if (state.mode !== previous.mode) this.restart();
    });
    this.restart();
    this.cleanups.push(() => swipe.dispose(), unsubscribe);
  }

  restart(): void {
    this.engine.resetShot();
  }

  update(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, size: { width: number; height: number }, delta: number): void {
    this.view = camera;
    this.size = size;
    const { engine, kicker } = this;
    engine.update(delta);
    const scaled = Math.min(0.1, delta) * engine.timeScale;
    this.clock += scaled;
    if (kicker.character.holder.visible) kicker.update(scaled);
    this.wall.update(scaled, engine.wall.jump);
    this.goal.update(scaled, this.clock);
    this.stadium.update(scaled);
    this.ball.update(engine.drawn, engine.ball.spin, scaled);
    this.emitMotion(scaled);
    this.effects.update(scaled);
    this.netMesh.update(renderer);
    const isMoving = engine.phase === "flight" || engine.phase === "done";
    this.camera.update(
      camera,
      { mode: store.getState().mode, kickSpot: engine.kickSpot, ball: engine.drawn, isMoving, isGoal: engine.flags.isGoal },
      delta,
      this.shouldSnap,
    );
    this.shouldSnap = false;
    this.updateBars();
  }

  dispose(): void {
    for (const cleanup of this.cleanups) cleanup();
    this.audio.dispose();
    this.keeper.dispose();
    this.kicker.dispose();
    this.wall.dispose();
    this.netMesh.dispose();
    this.effects.dispose();
    this.stadium.dispose();
    this.scene.traverse((item) => {
      if (!(item instanceof THREE.Mesh)) return;
      (item.geometry as THREE.BufferGeometry).dispose();
      const materials = (Array.isArray(item.material) ? item.material : [item.material]) as THREE.Material[];
      for (const material of materials) {
        for (const value of Object.values(material)) if (value instanceof THREE.CanvasTexture) value.dispose();
        material.dispose();
      }
    });
  }

  private applyKicker(isVisible: boolean): void {
    this.kicker.character.holder.visible = isVisible;
    this.engine.kickerBody = isVisible ? this.kicker : null;
  }

  private applyQuality(level: QualityLevel): void {
    this.stadium.setQuality(level);
    this.effects.setQuality(level);
    this.netMesh.setShadow(level !== "low");
  }

  private emitMotion(delta: number): void {
    const { engine, keeper, effects } = this;
    if (store.getState().hasTrail && engine.phase === "flight") effects.trail(engine.drawn, engine.ball.velocity, this.heat);
    // rastro curto das luvas no mergulho
    if (!keeper.isSaving || Math.abs(keeper.speedX) < 2.2) return;
    this.gloveClock += delta;
    if (this.gloveClock < 0.03) return;
    this.gloveClock = 0;
    effects.burst(keeper.hands, 0.02, GLOVE_COLORS[store.getState().level]);
  }

  private updateBars(): void {
    const { engine, hud } = this;
    if (engine.phase === "power" && hud.power) hud.power.style.transform = `scaleX(${engine.powerCursor})`;
    if (engine.phase !== "accuracy") return;
    if (hud.accuracy) hud.accuracy.style.left = `${engine.accuracyCursor * 100}%`;
    if (hud.zone) {
      hud.zone.style.left = `${(0.5 - engine.accuracyZone / 2) * 100}%`;
      hud.zone.style.width = `${engine.accuracyZone * 100}%`;
    }
  }

  /** Onde o gesto, contado a partir da bola, cruza o plano do gol. */
  private aimFrom(gesture: Swipe): { x: number; y: number; curve: number } | null {
    if (!this.view) return null;
    const { kickSpot } = this.engine;
    const { width, height } = this.size;
    this.projected.set(kickSpot.x, kickSpot.y, kickSpot.z).project(this.view);
    this.ndc.set(this.projected.x + (gesture.dx / width) * 2, this.projected.y - (gesture.dy / height) * 2);
    this.raycaster.setFromCamera(this.ndc, this.view);
    const { origin, direction } = this.raycaster.ray;
    if (direction.z >= 0) return null;
    const t = -origin.z / direction.z;
    return { x: origin.x + direction.x * t, y: Math.max(0.05, origin.y + direction.y * t), curve: gesture.curve };
  }

  private previewSwipe(gesture: Swipe, points: readonly SwipePoint[]): void {
    const aim = this.aimFrom(gesture);
    if (!aim || points.length < 3) return;
    this.guide.show(this.engine.kickSpot, { ...aim, y: Math.min(aim.y, 3.4) }, 27, tuning);
  }

  private releaseSwipe(gesture: Swipe): void {
    this.guide.hide();
    const aim = this.aimFrom(gesture);
    if (aim) this.engine.swipe(aim, gesture.power, gesture.miss);
  }

  private handleEvent(event: GameEvent): void {
    const { audio, effects, engine, stadium, camera } = this;
    const state = store.getState();
    switch (event.type) {
      case "phase":
        state.set({ phase: event.phase });
        break;
      case "reset":
        this.netMesh.markDirty();
        this.keeper.reset();
        this.kicker.place(engine.kickSpot);
        this.wall.place(engine.wall.isOn, engine.wall.spots, engine.kickSpot);
        effects.resetTrail();
        this.shouldSnap = true;
        state.set({ message: null, grade: null, shotInfo: "" });
        audio.play("whistle");
        break;
      case "kick":
        this.heat = clamp(event.power * 0.6 + Math.abs(engine.aim.curve) * 0.6, 0, 1);
        audio.play("kick", event.power);
        effects.grass(engine.kickSpot, 0.4 + event.power * 0.6);
        state.set({ grade: event.grade, shotInfo: event.info, shots: state.shots + 1 });
        break;
      case "bounce":
        audio.play("bounce", event.speed / 9);
        effects.grass(event.position, event.speed / 14, 0);
        break;
      case "post":
        audio.play("post", event.speed / 22);
        effects.burst(event.position, event.speed / 25);
        this.goal.hit(event.speed / 20);
        camera.shake((event.speed / 26) * tuning.cameraShake);
        break;
      case "save":
        audio.play("glove", event.speed / 26);
        effects.burst(event.position, event.speed / 40, GLOVE_COLORS[state.level]);
        camera.shake((event.speed / 60) * tuning.cameraShake);
        break;
      case "wall":
        audio.play("glove", event.speed / 30);
        break;
      case "net":
        if (!engine.flags.isGoal) break;
        audio.play("net", event.speed / 30);
        effects.burst(event.position, event.speed / 34);
        camera.shake((event.speed / 32) * tuning.cameraShake);
        break;
      case "goal":
        audio.play("goal");
        stadium.celebrate();
        effects.celebrate();
        break;
      case "result":
        if (!event.isGoal) audio.play("miss");
        state.set({
          message: { title: event.title, detail: event.detail, isGoal: event.isGoal },
          goals: state.goals + (event.isGoal ? 1 : 0),
        });
        break;
    }
  }

  /** Para os testes automáticos: chuta direto num ponto, sem gesto. */
  testShot(x: number, y: number, curve: number, power: number): void {
    this.engine.swipe({ x, y, curve }, power, 0);
  }

  get debug() {
    const { engine } = this;
    return {
      phase: engine.phase,
      ball: { ...engine.drawn },
      speed: lengthOf(engine.ball.velocity),
      depth: engine.net.depth,
      flags: { ...engine.flags },
      isCaught: engine.isCaught,
    };
  }
}

const GLOVE_COLORS: Record<KeeperLevel, string> = { 55: "#dfe6ec", 75: "#c8f24a", 92: "#ffd27a" };
