/**
 * Cancha Arcade (minigame de pênalti e falta). As regras de verdade ficam no banco (migration 20261221120000_cancha_arcade.sql):
 * o servidor decide o goleiro, os pontos, as vidas e as moedas. Aqui só os números que as telas mostram.
 */
export type ArcadeKind = "penalti" | "falta";

/** Séries que valem por dia, de cada modo (no banco: `arcade_start_run` e `get_my_arcade`, 20261224140000). */
export const ARCADE_RUNS_PER_DAY = 1;
export const ARCADE_LIVES = 3;
export const ARCADE_MAX_COINS_PER_RUN = 75;
export const ARCADE_MAX_COINS_PER_DAY = ARCADE_MAX_COINS_PER_RUN * ARCADE_RUNS_PER_DAY * 2;
export const ARCADE_WEEK_GOAL_DAYS = 5;

export const ARCADE_KIND_LABEL: Record<ArcadeKind, string> = { penalti: "Pênalti", falta: "Falta" };

/** Faixas de moedas por gols numa run que vale (espelho de `arcade_run_coins`). */
export const ARCADE_COIN_BANDS = [
  { goals: "1–2 gols", coins: 15 },
  { goals: "3–4 gols", coins: 30 },
  { goals: "5–7 gols", coins: 45 },
  { goals: "8–11 gols", coins: 60 },
  { goals: "12+ gols", coins: 75 },
] as const;

export type ArcadeSummary = {
  runsLeft: Record<ArcadeKind, number>;
  record: Record<ArcadeKind, number>;
  weekDays: number;
  coinsToday: number;
};

export type ArcadeRankingRow = { memberId: string; name: string; points: number };

export type ArcadeKickResult = {
  outcome: "gol" | "defesa" | "fora" | "trave" | "barreira";
  keeper_x: number;
  keeper_y: number;
  kick_points: number;
  total_points: number;
  goals: number;
  lives: number;
  ended: boolean;
  coins: number;
};

export function formatPoints(points: number): string {
  return points.toLocaleString("pt-BR");
}
