"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { MAX_ARC_BADGES } from "@/components/badge-arc";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

const schema = z.array(z.uuid()).max(MAX_ARC_BADGES);

export type SetCardBadgesResult =
  | { success: true }
  | { success: false; message: string };

/** Troca as insígnias da carta do jogador logado (até 3, na ordem do arco; lista vazia tira todas). */
export async function setCardBadges(
  awardIds: string[],
): Promise<SetCardBadgesResult> {
  const membership = await requireActiveMembership("/");
  const parsed = schema.safeParse(awardIds);
  if (!parsed.success) {
    return {
      success: false,
      message: `Cabem até ${MAX_ARC_BADGES} insígnias na carta.`,
    };
  }

  // A função confere de novo: a carta é do logado e os prêmios são dele.
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_active_badges", {
    target_member: membership.memberId,
    award_ids: parsed.data,
  });
  if (error) {
    console.error("setCardBadges: troca recusada", error);
    return {
      success: false,
      message:
        "Não foi possível trocar as insígnias. Confira a conexão e tente de novo.",
    };
  }

  revalidatePath("/", "layout");
  return { success: true };
}
