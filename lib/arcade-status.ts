import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * Há runs do Cancha Arcade que valem prêmio hoje? Para a bolinha do botão do cabeçalho (deduplicado por requisição; em erro,
 * `false` para nunca travar o cabeçalho).
 */
export const hasArcadeRunsToday = cache(async (groupId: string): Promise<boolean> => {
  const { data, error } = await (await createClient()).rpc("get_my_arcade", { target_group: groupId });
  if (error) {
    console.error("hasArcadeRunsToday", error);
    return false;
  }
  const row = data[0];
  return !row || row.penalty_runs_left + row.free_kick_runs_left > 0;
});
