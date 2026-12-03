"use server";

import { getMyPacks } from "@/app/loja/_data-access/get-my-packs";
import type { LoginCalendar } from "@/lib/daily-login";
import { getMyLoginCalendar } from "@/lib/daily-login-data";
import type { MyPack } from "@/lib/packs";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export type ClaimDailyLoginResult =
  | { success: true; isNew: boolean; calendar: LoginCalendar | null; newPacks: MyPack[] }
  | { success: false };

/**
 * Recolhe o bônus do dia (o banco registra o acesso em todas as peladas do jogador e entrega os pacotes devidos) e devolve o
 * calendário da pelada ativa e os pacotes que saíram agora. Chamar de novo no mesmo dia não dá nada a mais.
 */
export async function claimDailyLogin(): Promise<ClaimDailyLoginResult> {
  const membership = await requireActiveMembership("/");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("claim_daily_login");
  if (error) {
    console.error("claimDailyLogin: recolhimento falhou", error);
    return { success: false };
  }
  const row = data.find((entry) => entry.group_id === membership.groupId);
  const newPackIds = new Set(row?.new_packs ?? []);
  const [calendar, packs] = await Promise.all([
    getMyLoginCalendar(membership.groupId),
    newPackIds.size > 0 ? getMyPacks() : Promise.resolve([]),
  ]);
  return {
    success: true,
    isNew: row?.is_new ?? false,
    calendar,
    newPacks: packs.filter((pack) => newPackIds.has(pack.id) && pack.openedAt === null),
  };
}
