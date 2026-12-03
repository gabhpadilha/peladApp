import "server-only";
import { buildLoginCalendar, LOGIN_LAUNCH_DATE, type LoginCalendar } from "@/lib/daily-login";
import { createClient } from "@/lib/supabase/server";

const todayFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });

/** Hoje no fuso de Brasília (`AAAA-MM-DD`), o mesmo dia que o banco usa no recolhimento. */
export function getLoginToday(): string {
  return todayFormatter.format(new Date());
}

/** Calendário do bônus diário do logado nesta pelada. `null` antes do lançamento. */
export async function getMyLoginCalendar(groupId: string): Promise<LoginCalendar | null> {
  const today = getLoginToday();
  if (today < LOGIN_LAUNCH_DATE) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_my_login_days", { target_group: groupId });
  // Sem a migration no banco, o bônus diário fica escondido em vez de derrubar a Loja.
  if (error) {
    console.error("getMyLoginCalendar: dias de login indisponíveis", error);
    return null;
  }
  const row = data[0];
  if (!row) return null;
  return buildLoginCalendar(row.days, row.start_day, today);
}
