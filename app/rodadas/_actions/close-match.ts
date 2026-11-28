"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { sendPushToMembers } from "@/lib/push";
import { z } from "zod";
import { saveShowcase } from "@/lib/community-showcase";
import { getLeague } from "@/lib/league";
import { getThemeForDate } from "@/lib/card-themes";
import { MIN_SUBMISSIONS_TO_CLOSE } from "@/lib/round-rules";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

/** Erro próprio de `close_match`: ainda não há envios completos suficientes. */
const NOT_ENOUGH_SUBMISSIONS = "PA005";

export type CloseMatchResult =
  | { success: true; awardCount: number }
  | { success: false; message: string };

/**
 * Fecha a rodada: as notas passam a contar no OVR, ninguém mais envia, e as
 * cartas especiais saem das notas e do voto no Gol (com o tema sazonal da data do jogo).
 */
export async function closeMatch(matchId: string): Promise<CloseMatchResult> {
  const membership = await requireActiveMembership("/rodadas");
  if (membership.role !== "organizer") {
    return { success: false, message: "Só quem organiza a pelada pode fechar a rodada. Chame o organizador." };
  }

  const parsedMatchId = z.uuid().safeParse(matchId);
  if (!parsedMatchId.success) {
    return { success: false, message: "Não achei essa rodada. Recarregue a página e tente de novo." };
  }

  const supabase = await createClient();
  const { data: match } = await supabase
    .from("matches")
    .select("played_on, status, round, match_attendance(member_id)")
    .eq("id", parsedMatchId.data)
    .eq("group_id", membership.groupId)
    .maybeSingle();
  if (!match || match.status !== "open") {
    return { success: false, message: "Essa rodada não está aberta." };
  }

  // Fecha e distribui as cartas na mesma transação (função no banco).
  const { data: awardCount, error } = await supabase.rpc("close_match", {
    target_match: parsedMatchId.data,
    theme_key: getThemeForDate(match.played_on),
  });
  if (error) {
    return {
      success: false,
      message:
        error.code === NOT_ENOUGH_SUBMISSIONS
          ? `Para fechar, pelo menos ${MIN_SUBMISSIONS_TO_CLOSE} jogadores precisam enviar as notas de todos.`
          : "Não foi possível fechar a rodada.",
    };
  }

  // Pelada na comunidade: atualiza o recorte público (ranking e gols). Falhar aqui não desfaz o fechamento.
  try {
    const { data: group } = await supabase.from("groups").select("listed_at").eq("id", membership.groupId).maybeSingle();
    if (group?.listed_at) await saveShowcase(membership.groupId, await getLeague("/rodadas"));
  } catch (showcaseError) {
    console.error("closeMatch: recorte da comunidade", showcaseError);
  }

  // Notificação para quem jogou: o pacote e os vencedores já estão esperando.
  after(() =>
    sendPushToMembers(
      match.match_attendance.map((attendance) => attendance.member_id),
      { title: `Rodada ${match.round} fechada`, body: "Abra o pacote e veja os vencedores da rodada.", url: `/rodadas/${parsedMatchId.data}/vencedores` },
    ),
  );

  revalidatePath("/", "layout");
  return { success: true, awardCount: awardCount ?? 0 };
}
