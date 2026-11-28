import { getOvrFromStats, getStatsFromAttributes } from "@/lib/card-stats";
import { SCORE_MAX, SCORE_MIN } from "@/lib/ovr";
import type { PlayerRole } from "@/lib/round-position";
import { getRatingStats } from "@/lib/rating-stats";
import type { ScoreDraft } from "@/lib/rating-drafts";
import type { Player } from "@/types/player";

const clampScore = (value: number) => Math.min(SCORE_MAX, Math.max(SCORE_MIN, value));

/**
 * Votação rápida (2026-11-28, decisão do dono do app: "para os mais preguiçosos"): uma nota geral por colega, espalhada
 * pelas 3 estatísticas **seguindo o estilo da carta dele** (opção B). Cada estatística recebe a nota geral mais a
 * distância dela até o OVR da carta (em décimos: Ataque 82 numa carta 78 = +0,4) e, no fim, as 2 maiores somam
 * exatamente o dobro da nota geral, para a nota da rodada sair igual à que foi dada (OVR = média das 2 maiores).
 * Sem carta ainda, ou jogando fora da posição, vale o mesmo valor nas 3. Devolve os 6 atributos (pares iguais).
 */
export function spreadQuickScore(overall: number, role: PlayerRole, player: Pick<Player, "role" | "attributes">): ScoreDraft {
  const stats = getRatingStats(role);
  const cardStats = player.role === role ? getStatsFromAttributes(player.role, player.attributes) : [];
  const cardOvr = getOvrFromStats(cardStats);
  const values = stats.map((_, index) => {
    const statValue = cardStats[index]?.value ?? null;
    if (cardOvr === null || statValue === null) return overall;
    return clampScore(Math.round(overall + (statValue - cardOvr) / 10));
  });

  // As 2 maiores têm que somar 2 × a nota geral (a nota da rodada sai igual à dada).
  for (let guard = 0; guard < 40; guard++) {
    const order = values.map((value, index) => ({ value, index })).toSorted((a, b) => b.value - a.value);
    const [first, second] = order;
    const diff = overall * 2 - (first.value + second.value);
    if (diff === 0) break;
    if (diff < 0) values[first.index] = clampScore(first.value - 1);
    else values[second.index] = clampScore(second.value + 1);
  }

  const draft: ScoreDraft = {};
  stats.forEach((stat, index) => {
    draft[stat.attributes[0]] = values[index];
    draft[stat.attributes[1]] = values[index];
  });
  return draft;
}
