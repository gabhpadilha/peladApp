"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isFormationScheme } from "@/lib/match-format";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

const setTeamSchemeSchema = z.object({
  matchId: z.uuid(),
  team: z.union([z.literal(1), z.literal(2)]),
  scheme: z.string().regex(/^[1-5]-[1-5]-[1-5]$/),
});

export type SetTeamSchemeInput = z.infer<typeof setTeamSchemeSchema>;
export type SetTeamSchemeResult = { success: true } | { success: false; message: string };

/**
 * Troca o esquema de um time na mesa tática (Fut 7: 2-3-1, 3-2-1, 2-2-2, 3-1-2). Só muda o desenho da mesa; sorteio, notas e
 * prêmios não leem o esquema. Só o organizador (a policy de update de `matches` confere de novo no banco).
 */
export async function setTeamScheme(input: SetTeamSchemeInput): Promise<SetTeamSchemeResult> {
  const membership = await requireActiveMembership(`/rodadas/${input.matchId}`);
  if (membership.role !== "organizer") {
    return { success: false, message: "Só quem organiza a pelada pode mudar o esquema. Chame o organizador." };
  }
  const parsed = setTeamSchemeSchema.safeParse(input);
  if (!parsed.success || !isFormationScheme(membership.format, parsed.data.scheme)) {
    return { success: false, message: "Esse esquema não vale para a sua pelada. Recarregue a tela e tente de novo." };
  }
  const { matchId, team, scheme } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("matches")
    .update(team === 1 ? { scheme_team_1: scheme } : { scheme_team_2: scheme })
    .eq("id", matchId)
    .eq("group_id", membership.groupId)
    .select("id");
  if (error || !data?.length) {
    console.error("setTeamScheme", error ?? "nenhuma rodada atualizada");
    return { success: false, message: "Não deu para trocar o esquema agora. Confira a conexão e tente de novo." };
  }

  revalidatePath(`/rodadas/${matchId}`);
  return { success: true };
}
