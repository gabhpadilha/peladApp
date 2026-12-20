/** Vetor simples: serve para a física pura e também aceita um THREE.Vector3. */
export interface Vec {
  x: number;
  y: number;
  z: number;
}

export const vec = (x = 0, y = 0, z = 0): Vec => ({ x, y, z });
export const copyVec = (target: Vec, source: Vec): Vec => {
  target.x = source.x;
  target.y = source.y;
  target.z = source.z;
  return target;
};
export const lengthOf = (v: Vec): number => Math.hypot(v.x, v.y, v.z);
export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
export const lerp = (from: number, to: number, t: number): number => from + (to - from) * t;
export const smoothstep = (edge0: number, edge1: number, value: number): number => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Aproximação suave que não depende da taxa de quadros. */
export const damp = (rate: number, delta: number): number => 1 - Math.exp(-rate * delta);
