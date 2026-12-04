"use server";

import { getMyPacks } from "@/app/loja/_data-access/get-my-packs";
import type { LoginCalendar } from "@/lib/daily-login";
import { getLoginToday, getMyLoginCalendar } from "@/lib/daily-login-data";
import type { MyPack, PackSource } from "@/lib/packs";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export type ClaimDailyLoginResult =
  | { success: true; calendar: LoginCalendar | null; todayPacks: MyPack[] }
  | { success: false };

/** Pacotes que o bônus diário entrega (o Pacote Lendário aparece na abertura de pacote, não aqui). */
const LOGIN_SOURCES: ReadonlySet<PackSource> = new Set(["login_day", "login_week", "login_month"]);
const dayFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });

/**
 * Recolhe o bônus do dia (o banco registra o acesso em todas as peladas do jogador e entrega os pacotes devidos; chamar de novo no
 * mesmo dia não dá nada a mais) e devolve o calendário da pelada ativa e os pacotes do bônus que saíram HOJE, para o aviso mostrar
 * o que o jogador ganhou mesmo se o dia já tinha sido registrado antes (outro aparelho, outra aba).
 */
export async function claimDailyLogin(): Promise<ClaimDailyLoginResult> {
  const membership = await requireActiveMembership("/");
  const supabase = await createClient();
  const { error } = await supabase.rpc("claim_daily_login");
  if (error) {
    console.error("claimDailyLogin: recolhimento falhou", error);
    return { success: false };
  }
  const today = getLoginToday();
  const [calendar, packs] = await Promise.all([getMyLoginCalendar(membership.groupId), getMyPacks()]);
  return {
    success: true,
    calendar,
    todayPacks: packs.filter((pack) => LOGIN_SOURCES.has(pack.source) && dayFormatter.format(new Date(pack.createdAt)) === today),
  };
}
