import * as THREE from "three";
import { AppearanceMode, RenderMode, VFXParticles, vfxStore } from "wawa-vfx-vanilla";
import { LIME } from "../constants";
import { clamp, type Vec } from "../math";

type Triple = [number, number, number];
type SystemName = "trail" | "grass" | "spark" | "confetti";

const between = (min: number, max: number): number => min + Math.random() * (max - min);

/** Partículas do jogo (wawa-vfx, tudo instanciado): rastro, tufos de grama, faíscas na rede e papel picado no gol. */
export class ShotEffects extends THREE.Group {
  private readonly systems: Record<SystemName, VFXParticles>;
  private readonly lastTrail = new THREE.Vector3();
  private hasTrailStart = false;
  private clock = 0;
  private amount = 1;

  constructor() {
    super();
    this.systems = {
      trail: new VFXParticles("arcade-trail", {
        nbParticles: 700,
        renderMode: RenderMode.StretchBillboard,
        stretchScale: 2.6,
        intensity: 1.5,
        fadeSize: [0, 0],
        fadeAlpha: [0, 0.1],
        appearance: AppearanceMode.Circular,
        blendingMode: THREE.AdditiveBlending,
        frustumCulled: false,
      }),
      grass: new VFXParticles(
        "arcade-grass",
        {
          nbParticles: 260,
          renderMode: RenderMode.Mesh,
          intensity: 1,
          fadeSize: [0, 0.8],
          fadeAlpha: [0, 0.75],
          gravity: [0, -9.8, 0],
          blendingMode: THREE.NormalBlending,
          frustumCulled: false,
          side: THREE.DoubleSide,
        },
        undefined,
        undefined,
        new THREE.PlaneGeometry(0.35, 1),
      ),
      spark: new VFXParticles("arcade-spark", {
        nbParticles: 260,
        renderMode: RenderMode.StretchBillboard,
        stretchScale: 1.6,
        intensity: 2,
        fadeSize: [0, 0.3],
        fadeAlpha: [0, 0.3],
        gravity: [0, -3, 0],
        appearance: AppearanceMode.Circular,
        blendingMode: THREE.AdditiveBlending,
        frustumCulled: false,
      }),
      confetti: new VFXParticles(
        "arcade-confetti",
        {
          nbParticles: 320,
          renderMode: RenderMode.Mesh,
          intensity: 1,
          fadeSize: [0.05, 0.9],
          fadeAlpha: [0, 0.8],
          gravity: [0, -1.5, 0],
          blendingMode: THREE.NormalBlending,
          frustumCulled: false,
          side: THREE.DoubleSide,
        },
        undefined,
        undefined,
        new THREE.PlaneGeometry(1, 0.55),
      ),
    };
    for (const system of Object.values(this.systems)) {
      const mesh = system.getMesh();
      mesh.renderOrder = 6;
      this.add(mesh);
    }
  }

  setQuality(level: "low" | "medium" | "high"): void {
    this.amount = level === "low" ? 0.45 : level === "medium" ? 0.75 : 1;
  }

  update(delta: number): void {
    this.clock += delta;
    for (const system of Object.values(this.systems)) system.update(this.clock);
  }

  resetTrail(): void {
    this.hasTrailStart = false;
  }

  /** Rastro entre a posição anterior e a atual. `heat` (0 a 1): força e curva, do branco ao verde-limão. */
  trail(position: Vec, velocity: Vec, heat: number): void {
    const { lastTrail } = this;
    if (!this.hasTrailStart) {
      lastTrail.set(position.x, position.y, position.z);
      this.hasTrailStart = true;
      return;
    }
    const gap = Math.hypot(position.x - lastTrail.x, position.y - lastTrail.y, position.z - lastTrail.z);
    const speed = Math.hypot(velocity.x, velocity.y, velocity.z);
    const count = Math.min(10, Math.floor(gap / 0.07));
    if (!count || speed < 4) return;
    const direction: Triple = [velocity.x / speed, velocity.y / speed, velocity.z / speed];
    const color = `#${new THREE.Color(0xf4fff0).lerp(new THREE.Color(LIME), heat).getHexString()}`;
    let i = 0;
    this.emit("trail", count, () => {
      const t = ++i / count;
      const size = between(0.05, 0.085) * (0.7 + heat * 0.5);
      return {
        position: [
          THREE.MathUtils.lerp(lastTrail.x, position.x, t),
          THREE.MathUtils.lerp(lastTrail.y, position.y, t),
          THREE.MathUtils.lerp(lastTrail.z, position.z, t),
        ],
        direction,
        size: [size, size],
        life: 0.2 + heat * 0.22,
        speed: 0.6,
        start: color,
        end: LIME,
      };
    });
    lastTrail.set(position.x, position.y, position.z);
  }

  /** Tufos de grama que o pé ou a bola arranca. */
  grass(position: Vec, strength: number, forward = -1): void {
    const power = clamp(strength, 0, 1);
    this.emit("grass", Math.round((6 + 22 * power) * this.amount), () => ({
      position: [position.x + between(-0.1, 0.1), 0.03, position.z + between(-0.1, 0.1)],
      direction: [between(-0.8, 0.8), between(0.7, 1.7), between(-0.5, 0.5) + forward * 0.7],
      size: [between(0.018, 0.034), between(0.03, 0.075)],
      life: between(0.35, 0.7),
      speed: between(1, 1.4 + 1.8 * power),
      start: Math.random() < 0.2 ? "#5c4a2c" : Math.random() < 0.5 ? "#3f7a33" : "#6ea548",
      end: "#23401f",
      spin: true,
    }));
  }

  /** Faíscas discretas onde a bola encosta: rede, trave ou luva. */
  burst(position: Vec, strength: number, color = "#ffffff"): void {
    const power = clamp(strength, 0, 1);
    this.emit("spark", Math.round((6 + 24 * power) * this.amount), () => {
      const angle = Math.random() * Math.PI * 2;
      const size = between(0.018, 0.04);
      return {
        position: [position.x, position.y, position.z],
        direction: [Math.cos(angle), Math.sin(angle), between(-0.3, 0.7)],
        size: [size, size],
        life: between(0.18, 0.45),
        speed: between(1.2, 2 + 4 * power),
        start: color,
        end: LIME,
      };
    });
  }

  /** Papel picado dos dois lados do gol. */
  celebrate(): void {
    const colors = [LIME, "#f2f4ef", "#8fb52c", "#d8ddd2"];
    let i = 0;
    this.emit("confetti", Math.round(150 * this.amount), () => {
      const side = i++ % 2 ? 1 : -1;
      const color = colors[Math.floor(Math.random() * colors.length)];
      return {
        position: [side * between(4.6, 5.2), between(0.2, 0.6), between(-2.6, -0.6)],
        direction: [-side * between(0.15, 0.75), between(1, 1.6), between(-0.2, 0.5)],
        size: [between(0.04, 0.075), between(0.04, 0.075)],
        life: between(1.3, 2.5),
        speed: between(2, 4.1),
        start: color,
        end: color,
        spin: true,
      };
    });
  }

  dispose(): void {
    for (const system of Object.values(this.systems)) system.dispose();
  }

  private emit(
    name: SystemName,
    count: number,
    particle: () => {
      position: Triple;
      direction: Triple;
      size: [number, number];
      life: number;
      speed: number;
      start: string;
      end: string;
      spin?: boolean;
    },
  ): void {
    const store = vfxStore.getState();
    if (count <= 0 || !store.emitters[`arcade-${name}`]) return;
    store.emit(`arcade-${name}`, count, () => {
      const item = particle();
      const turn = (): Triple => (item.spin ? [between(-9, 9), between(-9, 9), between(-9, 9)] : [0, 0, 0]);
      return {
        position: item.position,
        direction: item.direction,
        scale: [item.size[0], item.size[1], item.size[0]],
        rotation: turn(),
        rotationSpeed: turn(),
        lifetime: [this.clock, item.life],
        colorStart: item.start,
        colorEnd: item.end,
        speed: [item.speed],
      };
    });
  }
}
