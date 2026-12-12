"use server";

import { z } from "zod";
import { sendPushToMembers } from "@/lib/push";
import { MISSED_RATINGS_PENALTY } from "@/lib/round-rules";
import { takeRateLimit } from "@/lib/rate-limit";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export type RemindMissingRatersResult = { success: true; sent: number; people: number } | { success: false; message: string };

/** Organizador: manda a notificação "Falta sua nota" para quem ainda não votou (menos os perdoados). */
export async function remindMissingRaters(matchId: string): Promise<RemindMissingRatersResult> {
  const parsed = z.uuid().safeParse(matchId);
  if (!parsed.success) return { success: false, message: "Não achei essa rodada. Recarregue a tela." };
  const membership = await requireActiveMembership(`/rodadas/${parsed.data}`);
  if (membership.role !== "organizer") {
    return { success: false, message: "Só quem organiza a pelada pode lembrar a galera." };
  }
  // Um lembrete por rodada a cada 10 minutos, para ninguém receber notificação repetida (revisão de 2026-12-12).
  if (!(await takeRateLimit("remind_raters", `${membership.groupId}:${parsed.data}`, 1, 10 * 60))) {
    return { success: false, message: "O lembrete acabou de ser enviado. Espere uns minutos para mandar de novo." };
  }
  const supabase = await createClient();
  const [{ data: missing, error }, { data: match }] = await Promise.all([
    supabase.rpc("get_missing_raters", { target_match: parsed.data }),
    supabase.from("matches").select("round").eq("id", parsed.data).maybeSingle(),
  ]);
  if (error || !match) {
    console.error("remindMissingRaters", error);
    return { success: false, message: "Não deu para mandar o lembrete. Confira a conexão e tente de novo." };
  }
  const people = missing.filter((row) => !row.pardoned && row.member_id !== membership.memberId).map((row) => row.member_id);
  const sent = await sendPushToMembers(people, {
    title: `Falta sua nota · Rodada ${match.round}`,
    body: `Vote antes de a rodada fechar para não levar −${MISSED_RATINGS_PENALTY} na nota. Dá para usar a votação rápida.`,
    url: `/avaliar/${parsed.data}`,
  });
  return { success: true, sent, people: people.length };
}
