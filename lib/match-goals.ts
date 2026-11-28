import { cache } from "react";
import { fetchAllRows } from "@/lib/fetch-all";
import { isGoalConfirmed, type MatchGoal, type RoundGoalsState } from "@/lib/goal-rules";
import { MISSED_RATINGS_PENALTY } from "@/lib/round-rules";
import { createClient } from "@/lib/supabase/server";

/** Leitura dos gols no servidor (as regras e os tipos ficam em `lib/goal-rules.ts`, que o navegador também usa). */
export type { MatchGoal, RoundGoalsState };

/** Gols informados em todas as rodadas da pelada, com as contagens (deduplicado por requisição). */
export const getGroupGoals = cache(async (groupId: string): Promise<MatchGoal[]> => {
  const supabase = await createClient();
  const data = await fetchAllRows((from, to) =>
    supabase.rpc("get_group_goals", { target_group: groupId }).order("match_id").order("member_id").range(from, to),
  );
  return data.map((row) => {
    // `organizer_confirmed` só existe depois da migration 20261119120000 (antes dela, vem indefinido = falso).
    const goal = { goals: row.goals, yes: row.yes_count, organizerConfirmed: row.organizer_confirmed === true };
    return {
      matchId: row.match_id,
      memberId: row.member_id,
      goals: row.goals,
      reportedBy: row.reported_by,
      yes: row.yes_count,
      no: row.no_count,
      organizerConfirmed: goal.organizerConfirmed,
      isConfirmed: isGoalConfirmed(goal),
    };
  });
});

export const getRoundGoalsState = cache(
  async (groupId: string, matchId: string, presentIds: readonly string[], memberId: string): Promise<RoundGoalsState> => {
    const supabase = await createClient();
    const [goals, votesResult] = await Promise.all([
      getGroupGoals(groupId),
      supabase.from("match_goal_confirmations").select("member_id, confirmed").eq("match_id", matchId).eq("voter_id", memberId),
    ]);
    if (votesResult.error) throw votesResult.error;

    const byMember = Object.fromEntries(goals.filter((goal) => goal.matchId === matchId).map((goal) => [goal.memberId, goal]));
    return {
      byMember,
      myVotes: Object.fromEntries(votesResult.data.map((row) => [row.member_id, row.confirmed])),
      missingIds: presentIds.filter((id) => !(id in byMember)),
    };
  },
);

/**
 * Gols confirmados por rodada fechada, chave "rodada:membro" (bônus de Ataque do OVR, `computeCareerCard`), a ordem das
 * rodadas e o desconto de quem não enviou as notas (mesma chave, `MISSED_RATINGS_PENALTY`).
 */
export async function getConfirmedGoalsByMember(
  groupId: string,
): Promise<{ goals: Map<string, number>; roundOrder: Map<string, number>; penalties: Map<string, number> }> {
  const supabase = await createClient();
  const [goals, closedResult] = await Promise.all([
    getGroupGoals(groupId),
    supabase.from("matches").select("id, round, match_attendance(member_id, missed_ratings)").eq("group_id", groupId).eq("status", "closed"),
  ]);
  if (closedResult.error) throw closedResult.error;
  const closedIds = new Set(closedResult.data.map((match) => match.id));
  const totals = new Map<string, number>();
  for (const goal of goals) {
    if (!goal.isConfirmed || !closedIds.has(goal.matchId)) continue;
    totals.set(`${goal.matchId}:${goal.memberId}`, goal.goals);
  }
  const penalties = new Map<string, number>();
  for (const match of closedResult.data) {
    for (const attendance of match.match_attendance) {
      if (attendance.missed_ratings) penalties.set(`${match.id}:${attendance.member_id}`, MISSED_RATINGS_PENALTY);
    }
  }
  return { goals: totals, roundOrder: new Map(closedResult.data.map((match) => [match.id, match.round])), penalties };
}
