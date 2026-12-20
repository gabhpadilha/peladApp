import * as THREE from "three";

/** Cores do manequim por parte do corpo. */
export interface MannequinLook {
  shirt: number;
  shorts: number;
  limbs: number;
  joints: number;
  head: number;
  hands: number;
  boots: number;
  band: number;
  /** Luz de recorte na silhueta. */
  rim: number;
  rimStrength: number;
  roughness: number;
  metalness: number;
}

export type BoneMap = Record<string, THREE.Bone>;

const SIDES = 12;
type Ring = { center: THREE.Vector3; x: THREE.Vector3; z: THREE.Vector3 };

class MeshBuilder {
  private readonly positions: number[] = [];
  private readonly colors: number[] = [];
  private readonly skinIndices: number[] = [];
  private readonly skinWeights: number[] = [];
  private readonly indices: number[] = [];

  ring(ring: Ring, color: THREE.Color, weights: [number, number][]): number {
    const start = this.positions.length / 3;
    const point = new THREE.Vector3();
    for (let s = 0; s < SIDES; s++) {
      const angle = (s / SIDES) * Math.PI * 2;
      point.copy(ring.center).addScaledVector(ring.x, Math.cos(angle)).addScaledVector(ring.z, Math.sin(angle));
      this.positions.push(point.x, point.y, point.z);
      this.colors.push(color.r, color.g, color.b);
      for (let k = 0; k < 4; k++) {
        this.skinIndices.push(weights[k]?.[0] ?? 0);
        this.skinWeights.push(weights[k]?.[1] ?? 0);
      }
    }
    return start;
  }

  join(a: number, b: number): void {
    for (let s = 0; s < SIDES; s++) {
      const next = (s + 1) % SIDES;
      this.indices.push(a + s, b + s, a + next, a + next, b + s, b + next);
    }
  }

  build(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(this.skinIndices, 4));
    geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(this.skinWeights, 4));
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    return geometry;
  }
}

/**
 * Manequim atlético feito no código, sem rosto: peças lisas presas nos ossos do esqueleto (o mesmo das animações).
 * Uma malha só por personagem, para custar um desenho. Os ossos precisam estar na pose de repouso.
 */
export function buildMannequinGeometry(bones: BoneMap, order: string[], look: MannequinLook, handScale = 1): THREE.BufferGeometry {
  const builder = new MeshBuilder();
  const at = (name: string) => new THREE.Vector3().setFromMatrixPosition(bones[name].matrixWorld);
  const index = (name: string) => order.indexOf(name);
  const color = (hex: number) => new THREE.Color(hex);

  /** Corpo liso ao redor de um eixo, com pontas arredondadas. `profile`: posição no eixo (0 a 1) e raio. */
  const limb = (
    from: THREE.Vector3,
    to: THREE.Vector3,
    bone: string,
    profile: [number, number][],
    paint: (t: number) => THREE.Color,
    flat = 1,
  ) => {
    const axis = to.clone().sub(from);
    const direction = axis.clone().normalize();
    const reference = Math.abs(direction.z) > 0.8 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
    const x = new THREE.Vector3().crossVectors(direction, reference).normalize();
    const z = new THREE.Vector3().crossVectors(x, direction).normalize();
    const size = axis.length();
    const rings: [number, number][] = [];
    const [firstT, firstR] = profile[0];
    const [lastT, lastR] = profile[profile.length - 1];
    for (const a of [1, 0.7, 0.35]) rings.push([firstT - (Math.sin((a * Math.PI) / 2) * firstR) / size, Math.max(0.0008, Math.cos((a * Math.PI) / 2) * firstR)]);
    rings.push(...profile);
    for (const a of [0.35, 0.7, 1]) rings.push([lastT + (Math.sin((a * Math.PI) / 2) * lastR) / size, Math.max(0.0008, Math.cos((a * Math.PI) / 2) * lastR)]);
    let previous = -1;
    for (const [t, radius] of rings) {
      const ring = builder.ring(
        { center: from.clone().addScaledVector(axis, t), x: x.clone().multiplyScalar(radius), z: z.clone().multiplyScalar(radius * flat) },
        paint(t),
        [[index(bone), 1]],
      );
      if (previous >= 0) builder.join(ring, previous);
      previous = ring;
    }
  };
  const solid = (hex: number) => {
    const value = color(hex);
    return () => value;
  };

  // tronco: um corpo só, dobrando junto com a coluna
  const hips = at("Hips");
  const neck = at("Neck");
  const spine: [string, number][] = [["Hips", 0], ["Spine", 0.2], ["Spine1", 0.45], ["Spine2", 0.7]];
  const height = neck.y - hips.y;
  const torso: [number, number, number][] = [
    [-0.24, 0.03, 0.03], [-0.2, 0.1, 0.082], [-0.1, 0.142, 0.108], [0.02, 0.15, 0.112], [0.16, 0.134, 0.1],
    [0.3, 0.128, 0.094], [0.45, 0.146, 0.104], [0.6, 0.168, 0.116], [0.74, 0.18, 0.12], [0.86, 0.166, 0.106],
    [0.95, 0.112, 0.08], [1.02, 0.062, 0.058], [1.1, 0.05, 0.05],
  ];
  let previous = -1;
  for (const [t, width, depth] of torso) {
    const after = spine.findIndex(([, start]) => start > t);
    const upper = after < 0 ? spine.length - 1 : Math.max(1, after);
    const [lowName, lowT] = spine[upper - 1];
    const [highName, highT] = spine[upper];
    const mix = THREE.MathUtils.clamp((t - lowT) / (highT - lowT), 0, 1);
    const isBand = t > 0.55 && t < 0.8;
    const paint = t < 0.04 ? look.shorts : t > 1 ? look.joints : isBand ? look.band : look.shirt;
    const ring = builder.ring(
      {
        center: new THREE.Vector3(hips.x, hips.y + t * height, THREE.MathUtils.lerp(hips.z, neck.z, THREE.MathUtils.clamp(t, 0, 1))),
        x: new THREE.Vector3(width, 0, 0),
        z: new THREE.Vector3(0, 0, depth),
      },
      color(paint),
      [[index(lowName), 1 - mix], [index(highName), mix]],
    );
    if (previous >= 0) builder.join(ring, previous);
    previous = ring;
  }

  const headBone = at("Head");
  limb(headBone.clone().add(new THREE.Vector3(0, 0.02, 0.012)), headBone.clone().add(new THREE.Vector3(0, 0.2, 0.02)), "Head",
    [[0.12, 0.052], [0.32, 0.072], [0.55, 0.084], [0.78, 0.083], [0.95, 0.066]], solid(look.head), 1.2);

  for (const side of ["Left", "Right"]) {
    const shoulder = at(`${side}Arm`);
    const elbow = at(`${side}ForeArm`);
    const wrist = at(`${side}Hand`);
    const knuckle = at(`${side}HandMiddle1`);
    const hip = at(`${side}UpLeg`);
    const knee = at(`${side}Leg`);
    const ankle = at(`${side}Foot`);
    const toe = at(`${side}ToeBase`);
    const sleeve = color(look.shirt);
    const arm = color(look.limbs);
    limb(shoulder, elbow, `${side}Arm`, [[0, 0.066], [0.2, 0.062], [0.5, 0.052], [0.9, 0.038]], (t) => (t < 0.55 ? sleeve : arm));
    limb(elbow, elbow.clone().lerp(wrist, 0.02), `${side}ForeArm`, [[0, 0.041], [1, 0.041]], solid(look.joints));
    limb(elbow, wrist, `${side}ForeArm`, [[0.06, 0.04], [0.28, 0.045], [0.7, 0.034], [0.97, 0.027]], solid(look.limbs));
    const palm = knuckle.clone().sub(wrist);
    limb(wrist, wrist.clone().addScaledVector(palm, 1.75), `${side}Hand`,
      [[0.02, 0.034 * handScale], [0.3, 0.044 * handScale], [0.62, 0.047 * handScale], [0.92, 0.033 * handScale]], solid(look.hands), 0.62);
    const shorts = color(look.shorts);
    const leg = color(look.limbs);
    limb(hip, knee, `${side}UpLeg`, [[0, 0.094], [0.2, 0.092], [0.5, 0.078], [0.56, 0.072], [0.93, 0.052]], (t) => (t < 0.53 ? shorts : leg));
    limb(knee, knee.clone().lerp(ankle, 0.02), `${side}Leg`, [[0, 0.054], [1, 0.054]], solid(look.joints));
    limb(knee, ankle, `${side}Leg`, [[0.06, 0.05], [0.28, 0.06], [0.62, 0.045], [0.95, 0.035]], solid(look.limbs));
    const sole = new THREE.Vector3(toe.x, Math.min(toe.y, 0.045), toe.z);
    const heel = ankle.clone().add(new THREE.Vector3(0, -0.045, -0.035));
    limb(heel, sole.clone().add(new THREE.Vector3(0, 0, 0.045)), `${side}Foot`, [[0, 0.041], [0.4, 0.048], [0.8, 0.044], [1, 0.032]], solid(look.boots), 0.9);
  }
  return builder.build();
}

/** Fosco, com luz de recorte no contorno: o corpo se separa do fundo escuro sem precisar de rosto nem textura. */
export function createMannequinMaterial(look: MannequinLook): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: look.roughness,
    metalness: look.metalness,
  });
  const rim = { value: new THREE.Color(look.rim).multiplyScalar(look.rimStrength) };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRim = rim;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uRim;")
      .replace(
        "#include <opaque_fragment>",
        `float rimEdge = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);
        outgoingLight += uRim * rimEdge * (0.45 + 0.55 * clamp(normal.y + 0.35, 0.0, 1.0));
        #include <opaque_fragment>`,
      );
  };
  return material;
}
