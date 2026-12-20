import * as THREE from "three";
import { buildMannequinGeometry, createMannequinMaterial, type BoneMap, type MannequinLook } from "./mannequin";

interface PlayOptions {
  fade?: number;
  isOnce?: boolean;
  speed?: number;
  at?: number;
}

const boneName = (name: string): string => name.replace(/^mixamorig\d*:?/, "");

function copyHierarchy(source: THREE.Object3D, bones: BoneMap): THREE.Object3D {
  const isBone = /^mixamorig/.test(source.name);
  const copy = isBone ? new THREE.Bone() : new THREE.Object3D();
  copy.name = source.name;
  copy.position.copy(source.position);
  copy.quaternion.copy(source.quaternion);
  copy.scale.copy(source.scale);
  if (copy instanceof THREE.Bone) bones[boneName(source.name)] = copy;
  for (const child of source.children) copy.add(copyHierarchy(child, bones));
  return copy;
}

/** Personagem do jogo: manequim + esqueleto + animações (`AnimationMixer`). */
export class Character {
  readonly holder = new THREE.Group();
  readonly bones: BoneMap = {};
  readonly mesh: THREE.SkinnedMesh;
  readonly mixer: THREE.AnimationMixer;
  private readonly actions = new Map<string, THREE.AnimationAction>();
  private current: THREE.AnimationAction | null = null;

  constructor(
    rig: THREE.Object3D,
    clips: readonly THREE.AnimationClip[],
    readonly look: MannequinLook,
    { handScale = 1, share = null as Character | null } = {},
  ) {
    const root = copyHierarchy(rig, this.bones);
    this.holder.add(root);
    this.holder.updateMatrixWorld(true);
    const order = Object.keys(this.bones);
    const geometry = share ? share.mesh.geometry : buildMannequinGeometry(this.bones, order, look, handScale);
    const material = share ? share.mesh.material : createMannequinMaterial(look);
    this.mesh = new THREE.SkinnedMesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    this.holder.add(this.mesh);
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(order.map((name) => this.bones[name])));
    this.mixer = new THREE.AnimationMixer(root);
    for (const clip of clips) this.actions.set(clip.name, this.mixer.clipAction(clip));
  }

  play(name: string, { fade = 0.2, isOnce = false, speed = 1, at = 0 }: PlayOptions = {}): void {
    const action = this.actions.get(name);
    if (!action || (this.current === action && !isOnce)) return;
    const previous = this.current;
    action.reset();
    action.setLoop(isOnce ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    action.clampWhenFinished = isOnce;
    action.time = at;
    action.timeScale = speed;
    action.setEffectiveWeight(1);
    action.play();
    if (previous && previous !== action) {
      if (fade > 0) previous.crossFadeTo(action, fade, false);
      else previous.stop();
    }
    this.current = action;
  }

  position(bone: string, target = new THREE.Vector3()): THREE.Vector3 {
    return target.setFromMatrixPosition(this.bones[bone].matrixWorld);
  }

  dispose(): void {
    this.mixer.stopAllAction();
    this.mesh.geometry.dispose();
    this.mesh.skeleton.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
