import { create } from "zustand";
import { DEFAULT_NET_TUNING, type NetTuning } from "../net/net-solver";
import { DEFAULT_BALL_TUNING, type BallTuning } from "../physics/ball-physics";

export type ShotMode = "penalty" | "freekick";
export type KeeperLevel = 55 | 75 | 92;
export type QualityLevel = "low" | "medium" | "high";
export type ControlMode = "gesture" | "bars";
export type Phase = "aim" | "power" | "accuracy" | "run" | "flight" | "done";

export interface ResultMessage {
  title: string;
  detail: string;
  isGoal: boolean;
}

interface GameState {
  mode: ShotMode;
  level: KeeperLevel;
  hasTrail: boolean;
  hasKicker: boolean;
  hasSlowMotion: boolean;
  hasSound: boolean;
  control: ControlMode;
  quality: QualityLevel;
  isQualityAuto: boolean;
  goals: number;
  shots: number;
  phase: Phase;
  isReady: boolean;
  message: ResultMessage | null;
  grade: string | null;
  shotInfo: string;
  set: (patch: Partial<Omit<GameState, "set">>) => void;
}

/**
 * Ponte entre o jogo 3D e a interface. O laço do jogo lê com `getState()` e só escreve quando algo muda de verdade
 * (fase, placar, resultado): nada aqui muda a cada quadro.
 */
export const useGameStore = create<GameState>()((set) => ({
  mode: "penalty",
  level: 75,
  hasTrail: true,
  hasKicker: true,
  hasSlowMotion: false,
  hasSound: true,
  control: "gesture",
  quality: "medium",
  isQualityAuto: true,
  goals: 0,
  shots: 0,
  phase: "aim",
  isReady: false,
  message: null,
  grade: null,
  shotInfo: "",
  set,
}));

export interface Tuning extends NetTuning, BallTuning {
  bloomIntensity: number;
  cameraShake: number;
}

/** Ajustes finos, mutáveis e fora do React: o painel de teste (?debug=1) escreve, o laço do jogo lê. */
export const tuning: Tuning = {
  ...DEFAULT_NET_TUNING,
  ...DEFAULT_BALL_TUNING,
  bloomIntensity: 0.55,
  cameraShake: 1,
};
