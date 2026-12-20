import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { LIME } from "../constants";

const BOARD_Z = -5;
const BOARD_HEIGHT = 0.95;
const SIGNS = ["RESENHA FC", "CANCHA CLUB", "RAÇA E RESENHA", "TEMPORADA 2026"];
const TIERS = [
  { start: -11, floor: 1.5, rows: 13 },
  { start: -23.5, floor: 8.4, rows: 13 },
];
const ROW_DEPTH = 0.86;
const ROW_RISE = 0.47;
const STAND_WIDTH = 70;

/** Estádio à noite: arquibancada escura, placas de LED, marquise e refletores que recortam a trave, a bola e a rede. */
export class Stadium extends THREE.Group {
  readonly key = new THREE.DirectionalLight(0xf4f7ff, 3.9);
  private readonly cheer = { value: 0 };
  private readonly time = { value: 0 };
  private readonly flash = { value: 0 };
  private readonly crowd: THREE.InstancedMesh;
  private readonly fullCrowd: number;
  private readonly beams = new THREE.Group();

  constructor() {
    super();
    this.addLights();
    this.addSky();
    this.addStands();
    this.crowd = this.createCrowd();
    this.fullCrowd = this.crowd.count;
    this.add(this.crowd, this.createBoards(), this.createRibbon());
    this.addFloodlights();
  }

  setQuality(level: "low" | "medium" | "high"): void {
    this.crowd.count = level === "low" ? Math.floor(this.fullCrowd * 0.6) : this.fullCrowd;
    this.beams.visible = level !== "low";
    this.key.castShadow = level !== "low";
    const size = level === "high" ? 2048 : 1024;
    if (this.key.shadow.mapSize.x !== size) {
      this.key.shadow.mapSize.set(size, size);
      this.key.shadow.map?.dispose();
      this.key.shadow.map = null;
    }
  }

  /** Torcida levanta e as placas piscam em verde-limão. */
  celebrate(): void {
    this.cheer.value = 1;
    this.flash.value = 1;
  }

  update(delta: number): void {
    this.time.value += delta;
    this.cheer.value *= Math.exp(-0.55 * delta);
    this.flash.value = Math.max(0, this.flash.value - delta * 0.42);
  }

  dispose(): void {
    this.key.dispose();
    this.crowd.dispose();
  }

  private addLights(): void {
    const { key } = this;
    key.position.set(-9, 19, 14);
    key.target.position.set(0, 0.5, 2);
    key.castShadow = true;
    const { shadow } = key;
    shadow.camera.left = -13;
    shadow.camera.right = 13;
    shadow.camera.top = 13;
    shadow.camera.bottom = -13;
    shadow.camera.near = 6;
    shadow.camera.far = 46;
    shadow.bias = -0.0004;
    shadow.normalBias = 0.025;
    shadow.radius = 3;
    // contraluz dos refletores de trás: recorta bola, trave e goleiro
    const rim = new THREE.DirectionalLight(0xcfe0ff, 2.2);
    rim.position.set(13, 15, -17);
    this.add(key, key.target, rim, new THREE.HemisphereLight(0x8fa9cc, 0x1c3320, 1.05));
  }

  private addSky(): void {
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(150, 24, 12),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `varying vec3 vDirection;
          void main() { vDirection = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `varying vec3 vDirection;
          void main() {
            float h = clamp(vDirection.y, 0.0, 1.0);
            vec3 color = mix(vec3(0.035, 0.052, 0.085), vec3(0.004, 0.007, 0.016), smoothstep(0.05, 0.6, h));
            gl_FragColor = vec4(color, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    );
    sky.frustumCulled = false;
    sky.renderOrder = -2;
    this.add(sky);
  }

  private addStands(): void {
    const steps: THREE.BufferGeometry[] = [];
    const box = (width: number, height: number, depth: number, x: number, y: number, z: number) => {
      const geometry = new THREE.BoxGeometry(width, height, depth);
      geometry.translate(x, y, z);
      steps.push(geometry);
    };
    for (const tier of TIERS) {
      for (let row = 0; row < tier.rows; row++) {
        box(STAND_WIDTH, ROW_RISE, ROW_DEPTH, 0, tier.floor + row * ROW_RISE - ROW_RISE / 2, tier.start - row * ROW_DEPTH);
      }
    }
    box(STAND_WIDTH, 1.5, 0.3, 0, 0.75, TIERS[0].start + 0.5);
    box(STAND_WIDTH, 1.3, 0.4, 0, 7.75, TIERS[1].start + 0.6);
    box(STAND_WIDTH + 6, 0.5, 15, 0, 18.6, -31); // marquise
    const concrete = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 1 });
    const stands = new THREE.Mesh(mergeGeometries(steps), concrete);
    for (const geometry of steps) geometry.dispose();
    this.add(stands);
  }

  /** Cada torcedor é uma silhueta virada para o campo; a altura do pulo é calculada na placa de vídeo. */
  private createCrowd(): THREE.InstancedMesh {
    const shape = new THREE.Shape();
    shape.moveTo(-0.27, 0);
    shape.lineTo(-0.29, 0.34);
    shape.quadraticCurveTo(-0.27, 0.53, -0.07, 0.56);
    shape.absarc(0, 0.67, 0.115, -Math.PI * 0.7, -Math.PI * 0.3, true);
    shape.lineTo(0.07, 0.56);
    shape.quadraticCurveTo(0.27, 0.53, 0.29, 0.34);
    shape.lineTo(0.27, 0);
    const geometry = new THREE.ShapeGeometry(shape, 3);
    const spots: [number, number, number][] = [];
    for (const tier of TIERS) {
      for (let row = 0; row < tier.rows; row++) {
        for (let seat = 0; seat < STAND_WIDTH / 0.58; seat++) {
          const x = -STAND_WIDTH / 2 + 0.3 + seat * 0.58;
          if (Math.abs(x % 11) < 0.65) continue; // escadas
          if (random(seat * 7.1 + row * 31.7 + tier.floor) < 0.1) continue; // cadeira vazia
          spots.push([x + (random(seat + row * 91) - 0.5) * 0.14, tier.floor + row * ROW_RISE, tier.start - row * ROW_DEPTH + 0.05]);
        }
      }
    }
    // embaralhado: no nível leve dá para cortar o fim da lista sem abrir buraco
    spots.sort((a, b) => random(a[0] * 13.7 + a[2]) - random(b[0] * 13.7 + b[2]));
    const material = new THREE.MeshBasicMaterial();
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.time;
      shader.uniforms.uCheer = this.cheer;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime, uCheer;\nvarying float vShade;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vec3 seat = instanceMatrix[3].xyz;
          float phase = fract(sin(dot(seat.xz, vec2(12.99, 78.23))) * 43758.5) * 6.28;
          float idle = sin(uTime * (1.2 + phase * 0.12) + phase) * 0.015;
          float hop = abs(sin(uTime * (7.0 + phase * 0.35) + phase)) * 0.34 * uCheer;
          transformed.y += idle + hop;
          transformed.x += sin(uTime * 1.7 + phase) * 0.02 * (0.4 + position.y);
          vShade = (0.16 + 1.25 * position.y * position.y) * mix(0.95, 0.5, smoothstep(-12.0, -34.0, seat.z)) * (0.7 + 0.1 * phase);`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vShade;")
        .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= vShade;");
    };
    const crowd = new THREE.InstancedMesh(geometry, material, spots.length);
    const matrix = new THREE.Matrix4();
    const tones = [0x1b2129, 0x252c36, 0x2d3540, 0x22302b, 0x39404a, 0x32293a, 0x444b55, 0x3a2c2a].map((hex) => new THREE.Color(hex));
    const lime = new THREE.Color(0x3d5215);
    spots.forEach(([x, y, z], i) => {
      const size = 0.94 + random(i * 3.3) * 0.16;
      matrix.makeScale(size, size, 1).setPosition(x, y, z);
      crowd.setMatrixAt(i, matrix);
      crowd.setColorAt(i, random(i * 1.7) < 0.025 ? lime : tones[Math.floor(random(i * 5.9) * tones.length)]);
    });
    crowd.frustumCulled = false;
    return crowd;
  }

  private createBoards(): THREE.Mesh {
    const canvas = document.createElement("canvas");
    canvas.width = 4096;
    canvas.height = 128;
    const context = canvas.getContext("2d");
    if (context) {
      context.fillStyle = "#000";
      context.fillRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width / SIGNS.length;
      const family = getComputedStyle(document.body).getPropertyValue("--font-barlow-condensed") || "sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      SIGNS.forEach((sign, i) => {
        // vermelho = texto em lima, verde = texto em branco: o shader pinta
        context.fillStyle = i % 2 ? "#f00" : "#0f0";
        context.font = `italic 800 92px ${family}, "Barlow Condensed", "Arial Narrow", sans-serif`;
        context.fillText(sign, (i + 0.5) * width, canvas.height / 2 + 5);
        context.fillStyle = "#00f";
        context.fillRect(i * width - 2, 22, 4, canvas.height - 44);
      });
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    const material = new THREE.ShaderMaterial({
      uniforms: { uSigns: { value: texture }, uTime: this.time, uFlash: this.flash, uLime: { value: new THREE.Color(LIME) } },
      vertexShader: `varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D uSigns; uniform float uTime, uFlash; uniform vec3 uLime; varying vec2 vUv;
        void main() {
          vec2 uv = vec2(vUv.x * 2.0 + uTime * 0.004, vUv.y);
          vec3 mask = texture2D(uSigns, uv).rgb;
          float blink = uFlash * (0.5 + 0.5 * sin(uTime * 22.0)) * step(0.02, uFlash);
          float sweep = smoothstep(0.12, 0.0, abs(fract(vUv.x * 3.0 - uTime * 0.9) - 0.5)) * uFlash;
          vec3 panel = vec3(0.008, 0.012, 0.011) + uLime * (blink * 0.22 + sweep * 0.5);
          vec3 color = panel + uLime * mask.r * (0.5 + blink * 2.2) + vec3(0.78, 0.82, 0.8) * mask.g * (0.5 + blink * 1.2);
          color += uLime * mask.b * 0.12;
          color *= 0.9 + 0.1 * sin(vUv.y * 190.0);
          gl_FragColor = vec4(color, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const boards = new THREE.Mesh(new THREE.PlaneGeometry(60, BOARD_HEIGHT), material);
    boards.position.set(0, BOARD_HEIGHT / 2 + 0.04, BOARD_Z);
    return boards;
  }

  /** Faixa fina de LED no anel de cima. */
  private createRibbon(): THREE.Mesh {
    const ribbon = new THREE.Mesh(
      new THREE.PlaneGeometry(STAND_WIDTH, 0.34),
      new THREE.ShaderMaterial({
        uniforms: { uTime: this.time, uFlash: this.flash, uLime: { value: new THREE.Color(LIME) } },
        vertexShader: `varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform float uTime, uFlash; uniform vec3 uLime; varying vec2 vUv;
          void main() {
            float dash = step(0.5, fract(vUv.x * 46.0 - uTime * (0.25 + uFlash * 3.0)));
            gl_FragColor = vec4(uLime * (0.1 + dash * (0.16 + uFlash * 2.0)), 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    );
    ribbon.position.set(0, 7.75, TIERS[1].start + 0.82);
    return ribbon;
  }

  private addFloodlights(): void {
    const lamps: THREE.BufferGeometry[] = [];
    const cones: THREE.BufferGeometry[] = [];
    for (const x of [-25, -15, -5, 5, 15, 25]) {
      for (const dx of [-1.5, -0.5, 0.5, 1.5]) {
        const lamp = new THREE.CircleGeometry(0.33, 16);
        lamp.translate(x + dx * 0.95, 18.05, -23.3);
        lamps.push(lamp);
      }
      const cone = new THREE.PlaneGeometry(1, 1, 1, 8);
      const position = cone.getAttribute("position");
      for (let i = 0; i < position.count; i++) {
        const down = 0.5 - position.getY(i);
        position.setXYZ(i, x * (1 - down * 0.42) + position.getX(i) * (3.2 + down * 9), 18 - down * 15, -23.2 + down * 11);
      }
      cones.push(cone);
    }
    const lampMesh = new THREE.Mesh(
      mergeGeometries(lamps),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf2f7ff).multiplyScalar(5), fog: false }),
    );
    const beam = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vUv;
        void main() {
          float side = smoothstep(0.0, 0.5, vUv.x) * smoothstep(1.0, 0.5, vUv.x);
          gl_FragColor = vec4(vec3(0.62, 0.74, 0.95) * side * vUv.y * vUv.y * 0.13, 1.0);
        }`,
    });
    const beamMesh = new THREE.Mesh(mergeGeometries(cones), beam);
    beamMesh.renderOrder = 1;
    this.beams.add(beamMesh);
    this.add(lampMesh, this.beams);
    for (const geometry of [...lamps, ...cones]) geometry.dispose();
  }
}

/** Neblina da noite: some com a arquibancada aos poucos e deixa a rede contra o escuro. */
export const createNightFog = (): THREE.FogExp2 => new THREE.FogExp2(0x070b12, 0.0135);

/** Sorteio fixo: o estádio sai igual em toda partida. */
function random(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 4.1414) * 43758.5453;
  return value - Math.floor(value);
}
