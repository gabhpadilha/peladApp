import "server-only";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

/** Dias com run do Cancha Arcade que deram Garra (+1 cada). Sem a função no banco, 0 (não derruba a Loja). */
export async function getMyArcadeDays(): Promise<number> {
  const membership = await requireActiveMembership("/loja");
  const { data, error } = await (await createClient()).rpc("get_my_arcade_days", { target_group: membership.groupId });
  if (error) {
    console.error("getMyArcadeDays", error);
    return 0;
  }
  return data ?? 0;
}
