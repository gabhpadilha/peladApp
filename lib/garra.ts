/**
 * Garra (design em docs/superpowers/specs/2026-12-03-login-diario-garra-design.md): barra que enche a cada pacote aberto, pela faixa,
 * para o pacote barato não virar atalho. A cada 50, o banco entrega um Pacote Lendário (`settle_garra`). Nunca cai, e lendária por
 * sorte não zera. Começa no lançamento (`LOGIN_LAUNCH_DATE`). Espelho no SQL: `garra_total` na migration `20261204120000`.
 */
import { LOGIN_LAUNCH_DATE } from "@/lib/daily-login";
import type { MyPack, PackTier } from "@/lib/packs";

export const GARRA_POINTS: Record<PackTier, number> = { A: 5, B: 3, C: 2, D: 1 };
export const GARRA_GOAL = 50;

/** Início do lançamento no fuso de Brasília (UTC−3), para comparar com `opened_at`. */
const LAUNCH_INSTANT = Date.parse(`${LOGIN_LAUNCH_DATE}T00:00:00-03:00`);

export function garraPoints(pack: Pick<MyPack, "tier" | "source">): number {
  return pack.source === "garra" ? 0 : GARRA_POINTS[pack.tier];
}

/**
 * Total de Garra: pacotes abertos desde o lançamento (o Pacote Lendário não conta) e, desde 2026-12-21, +1 por dia em que
 * jogou uma run que vale no Cancha Arcade (`arcadeDays`, de `get_my_arcade_days`; espelho de `garra_total`).
 */
export function garraTotal(packs: readonly Pick<MyPack, "tier" | "source" | "openedAt">[], arcadeDays = 0): number {
  return arcadeDays + packs.reduce((total, pack) => {
    if (!pack.openedAt || Date.parse(pack.openedAt) < LAUNCH_INSTANT) return total;
    return total + garraPoints(pack);
  }, 0);
}

export type GarraProgress = { total: number; current: number; goal: number; completed: number };

export function garraProgress(total: number): GarraProgress {
  return { total, current: total % GARRA_GOAL, goal: GARRA_GOAL, completed: Math.floor(total / GARRA_GOAL) };
}
