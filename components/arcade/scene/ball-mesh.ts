import * as THREE from "three";
import { BALL_RADIUS } from "../constants";
import type { Vec } from "../math";

/** Bola: branca com manchas escuras (desenho próprio), girando com o efeito, e uma sombra redonda no chão. */
export class BallMesh extends THREE.Group {
  private readonly ball: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
  private readonly shadow: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>;
  private readonly turn = new THREE.Quaternion();
  private readonly axis = new THREE.Vector3();

  constructor() {
    super();
    const material = new THREE.MeshStandardMaterial({ map: createBallTexture(), roughness: 0.42, emissive: 0xffffff, emissiveIntensity: 0.06 });
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS, 28, 20), material);
    this.ball.castShadow = true;
    this.shadow = new THREE.Mesh(
      new THREE.CircleGeometry(BALL_RADIUS * 1.5, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.014;
    this.shadow.renderOrder = 1;
    this.add(this.ball, this.shadow);
  }

  update(position: Vec, spin: Vec, delta: number): void {
    this.ball.position.set(position.x, position.y, position.z);
    const rate = Math.hypot(spin.x, spin.y, spin.z);
    if (rate > 0.01) {
      this.axis.set(spin.x / rate, spin.y / rate, spin.z / rate);
      this.ball.quaternion.premultiply(this.turn.setFromAxisAngle(this.axis, rate * delta));
    }
    const height = Math.max(0, position.y - BALL_RADIUS);
    this.shadow.position.x = position.x;
    this.shadow.position.z = position.z;
    this.shadow.scale.setScalar(1 + height * 0.5);
    this.shadow.material.opacity = 0.42 / (1 + height * 2.2);
  }
}

function createBallTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) {
    const image = context.createImageData(width, height);
    const golden = (1 + Math.sqrt(5)) / 2;
    const centers: THREE.Vector3[] = [];
    for (const a of [-1, 1]) {
      for (const b of [-golden, golden]) {
        centers.push(new THREE.Vector3(0, a, b), new THREE.Vector3(a, b, 0), new THREE.Vector3(b, 0, a));
      }
    }
    for (const center of centers) center.normalize();
    const point = new THREE.Vector3();
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const around = (x / width) * Math.PI * 2;
        const down = (y / height) * Math.PI;
        point.set(-Math.cos(around) * Math.sin(down), Math.cos(down), Math.sin(around) * Math.sin(down));
        const dots = centers.map((center) => center.dot(point)).sort((a, b) => b - a);
        const isPatch = dots[0] > 0.925;
        const isSeam = dots[0] - dots[1] < 0.012 || Math.abs(dots[0] - 0.925) < 0.004;
        const i = (y * width + x) * 4;
        const [r, g, b] = isPatch ? [24, 30, 30] : isSeam ? [150, 156, 152] : [246, 248, 244];
        image.data.set([r, g, b, 255], i);
      }
    }
    context.putImageData(image, 0, 0);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
