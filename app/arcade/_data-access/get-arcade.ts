import "server-only";
import { ARCADE_RUNS_PER_DAY, type ArcadeKind, type ArcadeRankingRow, type ArcadeSummary } from "@/lib/arcade";
import { createClient } from "@/lib/supabase/server";

/** Resumo do logado nesta pelada: runs que valem restantes hoje, recordes, dias da semana e moedas de hoje. */
export async function getArcadeSummary(groupId: string): Promise<ArcadeSummary> {
  const { data, error } = await (await createClient()).rpc("get_my_arcade", { target_group: groupId });
  if (error) throw error;
  const row = data[0];
  return {
    runsLeft: { penalti: row?.penalty_runs_left ?? ARCADE_RUNS_PER_DAY, falta: row?.free_kick_runs_left ?? ARCADE_RUNS_PER_DAY },
    record: { penalti: row?.penalty_record ?? 0, falta: row?.free_kick_record ?? 0 },
    weekDays: row?.week_days ?? 0,
    coinsToday: row?.coins_today ?? 0,
  };
}

/** Ranking da semana na pelada (Rei do Pênalti e Rei da Falta): melhor run de cada um, com o apelido. */
export async function getArcadeRanking(
  groupId: string,
  names: ReadonlyMap<string, string>,
): Promise<Record<ArcadeKind, ArcadeRankingRow[]>> {
  const { data, error } = await (await createClient()).rpc("get_arcade_week_ranking", { target_group: groupId });
  if (error) throw error;
  const ranking: Record<ArcadeKind, ArcadeRankingRow[]> = { penalti: [], falta: [] };
  for (const row of data) {
    if (row.kind !== "penalti" && row.kind !== "falta") continue;
    ranking[row.kind].push({ memberId: row.member_id, name: names.get(row.member_id) ?? "Jogador", points: row.best_points });
  }
  return ranking;
}
