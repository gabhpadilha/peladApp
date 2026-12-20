import * as THREE from "three";
import { BAR_Y, GOAL_DEPTH, POST_X } from "../constants";
import type { NetPanel, NetSolver } from "./net-solver";

const THREAD_RADIUS = 0.0062;
const BORDER_RADIUS = 0.013;
const TEXTURE_WIDTH = 64;
/** Catmull-Rom no meio do vão: a barriga sai lisa, sem quina a cada nó da física. */
const HALF_WEIGHTS = [-1 / 16, 9 / 16, 9 / 16, -1 / 16];
const NODE_WEIGHTS = [0, 1, 0, 0];

const COMMON = /* glsl */ `
  uniform sampler2D uNodes;
  uniform vec2 uResolution;
  uniform float uMinPixels, uShadow;
  uniform vec3 uShadowDirection;
  vec4 nodeAt(float index) {
    int i = int(index + 0.5);
    vec4 node = texelFetch(uNodes, ivec2(i % ${TEXTURE_WIDTH}, i / ${TEXTURE_WIDTH}), 0);
    if (uShadow > 0.5) {
      node.xyz -= uShadowDirection * (node.y / uShadowDirection.y);
      node.y = 0.012;
    }
    return node;
  }`;

const VERTEX = /* glsl */ `
  ${COMMON}
  attribute vec2 aNodes;
  attribute float aRadius;
  varying float vAcross, vCoverage, vHalfWidth, vTension, vLength;
  varying vec3 vSide, vToCamera;
  void main() {
    vec4 a = nodeAt(aNodes.x), b = nodeAt(aNodes.y);
    mat4 viewProjection = projectionMatrix * viewMatrix;
    vec4 clipA = viewProjection * vec4(a.xyz, 1.0), clipB = viewProjection * vec4(b.xyz, 1.0);
    vec2 direction = (clipB.xy / clipB.w - clipA.xy / clipA.w) * uResolution;
    float size = length(direction);
    direction = size > 1e-5 ? direction / size : vec2(1.0, 0.0);
    vec2 normal = vec2(-direction.y, direction.x);
    bool isStart = position.x < 0.5;
    vec4 clip = isStart ? clipA : clipB;
    vec3 world = isStart ? a.xyz : b.xyz;
    float pixels = aRadius * projectionMatrix[1][1] * uResolution.y * 0.5 / max(clip.w, 1e-3);
    float halfWidth = max(pixels, uMinPixels * 0.5);
    vCoverage = clamp(pixels / halfWidth, 0.0, 1.0);
    vHalfWidth = halfWidth;
    vec2 offset = normal * position.y * halfWidth + direction * (isStart ? -0.5 : 0.5) * halfWidth;
    clip.xy += offset / (uResolution * 0.5) * clip.w;
    gl_Position = clip;
    vToCamera = normalize(cameraPosition - world);
    vSide = normalize(cross(normalize(b.xyz - a.xyz + 1e-6), vToCamera) + 1e-6);
    vAcross = position.y;
    vTension = isStart ? a.w : b.w;
    vLength = position.x * length(b.xyz - a.xyz);
  }`;

const FRAGMENT = /* glsl */ `
  uniform float uShadow, uTensionGlow;
  uniform vec3 uLight, uColor, uTensionColor;
  varying float vAcross, vCoverage, vHalfWidth, vTension, vLength;
  varying vec3 vSide, vToCamera;
  void main() {
    float alpha = vCoverage * clamp((1.0 - abs(vAcross)) * vHalfWidth + 0.5, 0.0, 1.0);
    if (uShadow > 0.5) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 0.3 * alpha);
      return;
    }
    if (alpha < 0.08) discard;
    float across = clamp(vAcross, -1.0, 1.0);
    vec3 normal = normalize(vSide * across + vToCamera * sqrt(max(0.0, 1.0 - across * across)));
    float twist = 0.86 + 0.14 * sin(vLength * 520.0 + across * 2.6);
    float light = 0.5 + 0.5 * max(0.0, dot(normal, uLight)) + 0.12 * normal.y;
    float strain = smoothstep(0.03, 0.15, vTension) * uTensionGlow;
    vec3 color = uColor * light * twist + uTensionColor * strain;
    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** Desenho da rede: cada fio é uma fita virada para a câmera, com as posições vindas da física numa textura. */
export class NetMesh extends THREE.Group {
  private readonly nodeData: Float32Array;
  private readonly nodeTexture: THREE.DataTexture;
  private readonly sources: Uint32Array;
  private readonly weights: Float32Array;
  private readonly geometry = new THREE.InstancedBufferGeometry();
  private readonly threads: THREE.ShaderMaterial;
  private readonly shadow: THREE.ShaderMaterial;
  private readonly resolution = new THREE.Vector2(1, 1);
  private readonly shadowMesh: THREE.Mesh;
  private isDirty = true;

  constructor(private readonly solver: NetSolver) {
    super();
    const ids = new Map<string, number>();
    const sources: number[] = [];
    const weights: number[] = [];
    const borders: boolean[] = [];
    const segments: number[] = [];
    const seen = new Set<string>();
    const nodeAt = (panel: NetPanel, i: number, j: number): number => {
      const point = panel.point(i / (2 * (panel.columns - 1)), j / (2 * (panel.rows - 1)));
      const key = point.map((value) => Math.round(value * 1000)).join(",");
      const known = ids.get(key);
      if (known !== undefined) return known;
      const id = borders.length;
      ids.set(key, id);
      borders.push(isBorder(...point));
      const weightsI = i % 2 ? HALF_WEIGHTS : NODE_WEIGHTS;
      const weightsJ = j % 2 ? HALF_WEIGHTS : NODE_WEIGHTS;
      const column = (offset: number) => Math.min(panel.columns - 1, Math.max(0, (i >> 1) - 1 + offset));
      const row = (offset: number) => Math.min(panel.rows - 1, Math.max(0, (j >> 1) - 1 + offset));
      for (let b = 0; b < 4; b++) {
        for (let a = 0; a < 4; a++) {
          sources.push(panel.ids[row(b) * panel.columns + column(a)]);
          weights.push(weightsI[a] * weightsJ[b]);
        }
      }
      return id;
    };
    for (const panel of solver.panels) {
      const columns = 2 * panel.columns - 1;
      const rows = 2 * panel.rows - 1;
      const connect = (a: number, b: number) => {
        const key = a < b ? `${a}:${b}` : `${b}:${a}`;
        if (a === b || seen.has(key)) return;
        seen.add(key);
        segments.push(a, b);
      };
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < columns; i++) {
          const id = nodeAt(panel, i, j);
          if (i + 1 < columns) connect(id, nodeAt(panel, i + 1, j));
          if (j + 1 < rows) connect(id, nodeAt(panel, i, j + 1));
        }
      }
    }
    this.sources = new Uint32Array(sources);
    this.weights = new Float32Array(weights);
    const height = Math.ceil(borders.length / TEXTURE_WIDTH);
    this.nodeData = new Float32Array(TEXTURE_WIDTH * height * 4);
    this.nodeTexture = new THREE.DataTexture(this.nodeData, TEXTURE_WIDTH, height, THREE.RGBAFormat, THREE.FloatType);

    const radii = new Float32Array(segments.length / 2);
    for (let i = 0; i < radii.length; i++) {
      radii[i] = borders[segments[i * 2]] && borders[segments[i * 2 + 1]] ? BORDER_RADIUS : THREAD_RADIUS;
    }
    this.geometry.setAttribute("position", new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], 3));
    this.geometry.setIndex([0, 1, 2, 1, 3, 2]);
    this.geometry.setAttribute("aNodes", new THREE.InstancedBufferAttribute(new Float32Array(segments), 2));
    this.geometry.setAttribute("aRadius", new THREE.InstancedBufferAttribute(radii, 1));
    this.geometry.instanceCount = radii.length;

    this.threads = this.createMaterial(false);
    this.shadow = this.createMaterial(true);
    const threads = new THREE.Mesh(this.geometry, this.threads);
    this.shadowMesh = new THREE.Mesh(this.geometry, this.shadow);
    threads.frustumCulled = false;
    threads.renderOrder = 3;
    this.shadowMesh.frustumCulled = false;
    this.shadowMesh.renderOrder = 1;
    this.add(this.shadowMesh, threads);
  }

  setShadow(isVisible: boolean): void {
    this.shadowMesh.visible = isVisible;
  }

  setLight(direction: THREE.Vector3): void {
    for (const material of [this.threads, this.shadow]) {
      (material.uniforms.uLight.value as THREE.Vector3).copy(direction);
      (material.uniforms.uShadowDirection.value as THREE.Vector3).copy(direction).negate();
    }
  }

  update(renderer: THREE.WebGLRenderer): void {
    renderer.getDrawingBufferSize(this.resolution);
    if (!this.isDirty && !this.solver.isAwake) return;
    this.isDirty = this.solver.isAwake; // um quadro a mais depois de parar, para ficar na forma final
    this.solver.measureShape();
    const { positions, tension } = this.solver;
    const { nodeData, sources, weights } = this;
    for (let v = 0; v < sources.length / 16; v++) {
      let x = 0;
      let y = 0;
      let z = 0;
      let strain = 0;
      for (let k = v * 16; k < v * 16 + 16; k++) {
        const weight = weights[k];
        if (!weight) continue;
        const node = sources[k];
        x += positions[node * 3] * weight;
        y += positions[node * 3 + 1] * weight;
        z += positions[node * 3 + 2] * weight;
        strain += tension[node] * weight;
      }
      nodeData[v * 4] = x;
      nodeData[v * 4 + 1] = y;
      nodeData[v * 4 + 2] = z;
      nodeData[v * 4 + 3] = strain;
    }
    this.nodeTexture.needsUpdate = true;
  }

  /** Chame depois de `solver.reset()`, para redesenhar a rede parada. */
  markDirty(): void {
    this.isDirty = true;
  }

  dispose(): void {
    this.geometry.dispose();
    this.threads.dispose();
    this.shadow.dispose();
    this.nodeTexture.dispose();
  }

  private createMaterial(isShadow: boolean): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uNodes: { value: this.nodeTexture },
        uResolution: { value: this.resolution },
        uMinPixels: { value: 1.5 },
        uShadow: { value: isShadow ? 1 : 0 },
        uShadowDirection: { value: new THREE.Vector3(0, -1, 0) },
        uLight: { value: new THREE.Vector3(0, 1, 0) },
        uColor: { value: new THREE.Color(0xf4f6f0).multiplyScalar(0.95) },
        uTensionColor: { value: new THREE.Color(0xe9ffb0).multiplyScalar(0.9) },
        uTensionGlow: { value: 1 },
      },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: !isShadow,
      side: THREE.DoubleSide,
    });
  }
}

/** Cordas mais grossas: boca do gol, quinas e barra do chão. */
function isBorder(x: number, y: number, z: number): boolean {
  const edges = [
    Math.abs(Math.abs(x) - POST_X) < 0.01,
    y < 0.01 || y > BAR_Y - 0.01,
    z > -0.01 || z < -GOAL_DEPTH + 0.01,
  ];
  return edges.filter(Boolean).length >= 2;
}
