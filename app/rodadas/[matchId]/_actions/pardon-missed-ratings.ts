"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

const pardonSchema = z.object({ matchId: z.uuid(), memberId: z.uuid(), pardoned: z.boolean() });

export type PardonMissedRatingsResult = { success: true } | { success: false; message: string };

/**
 * Organizador perdoa (ou desfaz o perdão de) quem ainda não enviou as notas: essa pessoa não leva o -2 na nota da
 * rodada quando ela fechar. Só com a rodada aberta e nunca a si mesmo (o banco confere em `pardon_missed_ratings`).
 */
export async function pardonMissedRatings(input: z.infer<typeof pardonSchema>): Promise<PardonMissedRatingsResult> {
  const parsed = pardonSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Não salvou. Confira a conexão e toque de novo." };
  const membership = await requireActiveMembership(`/rodadas/${parsed.data.matchId}`);
  if (membership.role !== "organizer") {
    return { success: false, message: "Só quem organiza a pelada pode perdoar. Chame o organizador." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("pardon_missed_ratings", {
    target_match: parsed.data.matchId,
    target_member: parsed.data.memberId,
    is_pardoned: parsed.data.pardoned,
  });
  if (error) {
    console.error("pardonMissedRatings", error);
    if (error.message.includes("round is not open")) return { success: false, message: "Essa rodada já foi fechada." };
    if (error.message.includes("yourself")) return { success: false, message: "Você não perdoa a si mesmo." };
    return { success: false, message: "Não salvou. Confira a conexão e toque de novo." };
  }
  revalidatePath(`/rodadas/${parsed.data.matchId}`);
  return { success: true };
}
