/**
 * Envios completos (nota para todos os outros presentes) que a rodada precisa
 * para o organizador poder fechar. Espelha `close_match` no banco: mudou um, mude o outro.
 */
export const MIN_SUBMISSIONS_TO_CLOSE = 5;

/**
 * A partir de quantas notas recebidas na rodada a maior e a menor saem da média
 * (modelo da Street League). Espelha `counted_evaluations` no banco, que já
 * devolve só as notas que contam; aqui é só para os textos.
 */
export const TRIMMED_MEAN_MIN_RATINGS = 4;

/**
 * Punição de quem jogou e não enviou as notas de todos até a rodada fechar (2026-11-28, pedido do dono do app): -2 na
 * nota da rodada, em todas as estatísticas dela (escala da carta, 0-99). O banco grava quem levou ao fechar
 * (`match_attendance.missed_ratings`, migration 20261121120000) e desconta o mesmo nos prêmios, pacotes e ranking do mês;
 * o organizador pode perdoar até fechar. XP e CanchaCoins não mudam. Mudou aqui, mude `round_penalty` no banco.
 */
export const MISSED_RATINGS_PENALTY = 2;

/** Desconto da nota da rodada desse jogador (0 ou `MISSED_RATINGS_PENALTY`). */
export function getRoundPenalty(match: { missedRatingIds: readonly string[] }, playerId: string): number {
  return match.missedRatingIds.includes(playerId) ? MISSED_RATINGS_PENALTY : 0;
}

/** Desconto de cada rodada do jogador (`matchId` → pontos), só onde houve. */
export function getPenaltyByMatch(matches: readonly { id: string; missedRatingIds: readonly string[] }[], playerId: string): Map<string, number> {
  return new Map(matches.filter((match) => match.missedRatingIds.includes(playerId)).map((match) => [match.id, MISSED_RATINGS_PENALTY]));
}
