"use server";

import { after } from "next/server";
import { sendPushToMembers } from "@/lib/push";
import { MISSED_RATINGS_PENALTY } from "@/lib/round-rules";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveMembership } from "@/lib/session";
import { GROUP_SUSPENDED_MESSAGE, WEEKLY_LIMIT_MESSAGE } from "@/lib/platform";
import { getDatabaseErrorMessage } from "@/lib/supabase/errors";
import { createClient } from "@/lib/supabase/server";
import { newMatchSchema, type NewMatchInput } from "../_schemas/new-match-schema";

export type CreateMatchResult =
  | { success: true; round: number; matchId: string }
  | { success: false; message: string };

/** Organizador cria a rodada com os confirmados já divididos em Branco e Preto, titulares e reservas (atômico no banco). */
export async function createMatch(input: NewMatchInput): Promise<CreateMatchResult> {
  const membership = await requireActiveMembership("/rodadas");
  if (membership.role !== "organizer") {
    return { success: false, message: "Só quem organiza a pelada pode criar a rodada. Chame o organizador." };
  }

  const validation = newMatchSchema.safeParse(input);
  if (!validation.success) {
    const [firstIssue] = z.flattenError(validation.error).formErrors;
    return { success: false, message: firstIssue ?? "Confira a data e os times." };
  }
  const { playedOn, players } = validation.data;

  const supabase = await createClient();
  const { data: matchId, error } = await supabase.rpc("create_match", {
    target_group: membership.groupId,
    match_date: playedOn,
    present_member_ids: players.map((player) => player.memberId),
    team_numbers: players.map((player) => player.team),
    reserve_flags: players.map((player) => player.reserve),
  });
  if (error?.code === "PA009") return { success: false, message: GROUP_SUSPENDED_MESSAGE };
  if (error?.code === "PA011") return { success: false, message: WEEKLY_LIMIT_MESSAGE };
  if (error || !matchId) {
    return {
      success: false,
      message: error
        ? getDatabaseErrorMessage(error, "Não foi possível criar a rodada.")
        : "Não foi possível criar a rodada.",
    };
  }

  const { data: match } = await supabase.from("matches").select("round").eq("id", matchId).single();
  // Notificação para quem foi escalado (menos quem criou), depois da resposta: não atrasa a tela.
  const round = match?.round ?? 0;
  const notify = players.map((player) => player.memberId).filter((memberId) => memberId !== membership.memberId);
  after(() =>
    sendPushToMembers(notify, {
      title: `Rodada ${round} aberta`,
      body: `Informe seus gols e dê as notas. Quem não votar até fechar leva −${MISSED_RATINGS_PENALTY} na nota.`,
      url: `/avaliar/${matchId}`,
    }),
  );
  revalidatePath("/rodadas");
  return { success: true, round: match?.round ?? 0, matchId };
}
