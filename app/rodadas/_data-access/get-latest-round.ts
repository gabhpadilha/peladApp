import { getLeague } from "@/lib/league";

/**
 * Resumo da última rodada fechada (prêmios e ranking), mostrado em Rodadas logo abaixo do "Criar rodada". Morava na Home até
 * 2026-12-01 (pedido do dono do app: Rodadas com o botão de criar e, embaixo, o resumo da rodada anterior).
 */
export async function getLatestRound() {
  const league = await getLeague("/rodadas");
  const match = league.latestClosedMatch;
  if (!match) return null;
  return {
    match,
    awards: league.awards.filter((award) => award.matchId === match.id),
    ranking: league.getRoundRanking(match.id),
    myId: league.currentMemberId,
  };
}
