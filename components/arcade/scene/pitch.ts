import * as THREE from "three";
import { BAR_Y, GOAL_DEPTH, POST_RADIUS, POST_X } from "../constants";

const FIELD = 64;
const FIELD_START = -10;
const GRASS_TILE = 1.5;

export interface GrassTextures {
  color: THREE.Texture;
  normal: THREE.Texture;
  roughness: THREE.Texture;
  stripes: THREE.Texture;
  wear: THREE.Texture;
}

/** Grama feita no Blender: folha que se repete a cada 1,5 m, faixas de corte e desgaste na área, tudo num material. */
export function createPitch(textures: GrassTextures, anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  for (const texture of [textures.color, textures.normal, textures.roughness]) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(FIELD / GRASS_TILE, FIELD / GRASS_TILE);
    texture.anisotropy = anisotropy;
  }
  textures.stripes.wrapS = textures.stripes.wrapT = THREE.RepeatWrapping;
  for (const texture of [textures.color, textures.stripes, textures.wear]) texture.colorSpace = THREE.SRGBColorSpace;
  // o carregador já pode ter mandado a textura para a placa de vídeo: sem isso, a cor e a repetição ficam antigas
  for (const texture of Object.values(textures) as THREE.Texture[]) texture.needsUpdate = true;

  const grass = new THREE.MeshStandardMaterial({
    map: textures.color,
    normalMap: textures.normal,
    roughnessMap: textures.roughness,
    normalScale: new THREE.Vector2(0.9, 0.9),
  });
  grass.onBeforeCompile = (shader) => {
    shader.uniforms.uStripes = { value: textures.stripes };
    shader.uniforms.uWear = { value: textures.wear };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vField;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvField = (modelMatrix * vec4(position, 1.0)).xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vField;\nuniform sampler2D uStripes, uWear;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        float blade = diffuseColor.g;
        vec3 far = texture2D(map, vMapUv / 4.7).rgb; // de longe a folha viraria um quadriculado
        diffuseColor.rgb = mix(diffuseColor.rgb, far, smoothstep(6.0, 22.0, vViewPosition.z) * 0.5);
        diffuseColor.rgb *= texture2D(uStripes, vField / 11.0).rgb;
        vec2 wearUv = vec2((vField.x + 10.0) / 20.0, 1.0 - vField.y / 20.0);
        vec4 soil = texture2D(uWear, wearUv);
        soil.a *= step(0.0, wearUv.x) * step(wearUv.x, 1.0) * step(0.0, wearUv.y) * step(wearUv.y, 1.0);
        soil.rgb *= 0.25 + 0.75 * min(blade / 0.097, 2.2);
        diffuseColor.rgb = mix(diffuseColor.rgb, soil.rgb, clamp((soil.a - blade * 0.5) * 1.35, 0.0, 1.0));`,
      );
  };
  const field = new THREE.Mesh(new THREE.PlaneGeometry(FIELD, FIELD), grass);
  field.rotation.x = -Math.PI / 2;
  field.position.z = FIELD_START + FIELD / 2;
  field.receiveShadow = true;

  const lines = new THREE.Mesh(
    new THREE.PlaneGeometry(FIELD, FIELD),
    new THREE.MeshStandardMaterial({
      map: createLines(),
      transparent: true,
      roughness: 0.95,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  lines.rotation.x = -Math.PI / 2;
  lines.position.set(0, 0.004, field.position.z);
  lines.receiveShadow = true;

  const around = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 220),
    new THREE.MeshStandardMaterial({ color: 0x0c140f, roughness: 1 }),
  );
  around.rotation.x = -Math.PI / 2;
  around.position.y = -0.03;
  group.add(around, field, lines);
  return group;
}

function createLines(): THREE.CanvasTexture {
  const size = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const scale = size / FIELD;
    const at = (x: number, z: number): [number, number] => [(x + FIELD / 2) * scale, (z - FIELD_START) * scale];
    const path = (...points: [number, number][]) => {
      context.beginPath();
      points.forEach((point, i) => (i ? context.lineTo(...at(...point)) : context.moveTo(...at(...point))));
      context.stroke();
    };
    context.strokeStyle = context.fillStyle = "rgba(255,255,255,.92)";
    context.lineWidth = 0.12 * scale;
    path([-FIELD / 2, 0], [FIELD / 2, 0]);
    path([-20.16, 0], [-20.16, 16.5], [20.16, 16.5], [20.16, 0]);
    path([-9.16, 0], [-9.16, 5.5], [9.16, 5.5], [9.16, 0]);
    const arc = Math.acos(5.5 / 9.15);
    context.beginPath();
    context.arc(...at(0, 11), 9.15 * scale, Math.PI / 2 - arc, Math.PI / 2 + arc);
    context.stroke();
    context.beginPath();
    context.arc(...at(0, 11), 0.15 * scale, 0, Math.PI * 2);
    context.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Traves, travessão e as hastes de trás que esticam a rede. */
export class GoalFrame extends THREE.Group {
  private readonly posts = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.05, emissive: 0xffffff, emissiveIntensity: 0.12 });
  private readonly stays = new THREE.MeshStandardMaterial({ color: 0x15181b, roughness: 0.6, metalness: 0.4 });
  private shake = 0;

  constructor() {
    super();
    const back = -GOAL_DEPTH - 0.4;
    const out = POST_X + 0.3;
    this.bar([-POST_X, 0, 0], [-POST_X, BAR_Y, 0], POST_RADIUS, this.posts);
    this.bar([POST_X, 0, 0], [POST_X, BAR_Y, 0], POST_RADIUS, this.posts);
    this.bar([-POST_X - POST_RADIUS, BAR_Y, 0], [POST_X + POST_RADIUS, BAR_Y, 0], POST_RADIUS, this.posts);
    for (const side of [-1, 1]) {
      this.bar([side * out, 0, back], [side * out, BAR_Y + 0.12, back], 0.035, this.stays);
      this.bar([side * out, BAR_Y + 0.12, back], [side * POST_X, BAR_Y, -GOAL_DEPTH], 0.008, this.stays);
    }
  }

  hit(strength: number): void {
    this.shake = Math.min(1, strength);
  }

  update(delta: number, time: number): void {
    if (this.shake < 0.002) return;
    this.shake *= Math.exp(-7 * delta);
    this.position.z = Math.sin(time * 95) * 0.014 * this.shake;
    this.position.y = Math.sin(time * 120) * 0.006 * this.shake;
  }

  private bar(from: [number, number, number], to: [number, number, number], radius: number, material: THREE.Material): void {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, a.distanceTo(b), 18), material);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    mesh.castShadow = true;
    this.add(mesh);
  }
}
