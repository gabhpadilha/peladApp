// Tipos de fisica.js para o servidor do app (o jogo usa o .js direto no navegador).
export type ArcadeMode = "penalti" | "falta";
export type ArcadeGrade = "perfeito" | "bom" | "normal" | "ruim";
export type ArcadeClaim = "alvo" | "fora" | "trave" | "barreira";

export type PlannedShot = {
  e: number;
  m: number;
  grade: ArcadeGrade;
  vel: number;
  dip: number;
  knuck: boolean;
  yaw: number;
  pitch: number;
  spin: [number, number, number];
  ball: [number, number, number];
  claim: ArcadeClaim;
  x: number;
  y: number;
  /** segundos até a bola cruzar a linha do gol (null se não chega) */
  t: number | null;
};

export const HW: number;
export const GH: number;
export const SPOTS_FALTA: ReadonlyArray<readonly [number, number]>;
export function powerOf(tPow: number): number;
export function cursorOf(p: number, tPerf: number, barPhase: number, mode: ArcadeMode): number;
export function bands(p: number, mode: ArcadeMode): { perfeito: number; bom: number; normal: number };
export function gradeOf(p: number, u: number, mode: ArcadeMode): { e: number; m: number; grade: ArcadeGrade };
export function planShot(input: {
  mode: ArcadeMode;
  spot: number;
  aim: { x: number; y: number; cx: number; cy: number; manual?: boolean };
  p: number;
  u: number;
  noise?: [number, number];
}): PlannedShot;
