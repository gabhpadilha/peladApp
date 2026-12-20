"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { LOGIN_LAUNCH_DATE } from "@/lib/daily-login";
import { getLoginToday } from "@/lib/daily-login-data";
import { GARRA_GOAL, garraPoints, garraTotal } from "@/lib/garra";
import { isPackRarity, type MyPack, type OpenedPack } from "@/lib/packs";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { getMyArcadeDays } from "../_data-access/get-my-arcade-days";
import { getMyPacks } from "../_data-access/get-my-packs";

/** Garra depois de abrir: quanto subiu e, se completou, o Pacote Lendário que o banco acabou de criar. */
export type GarraGain = { points: number; before: number; after: number; legendaryPack: MyPack | null };

export type OpenPackResult =
  | { success: true; pack: OpenedPack; garra: GarraGain | null }
  | { success: false; message: string };

const packIdSchema = z.uuid();

/** Abre um pacote guardado: o banco revela a skin sorteada no fechamento e concede (repetida vira cópia extra). Pacote de várias skins devolve todas. */
export async function openPack(packId: string): Promise<OpenPackResult> {
  await requireActiveMembership("/loja");
  if (!packIdSchema.safeParse(packId).success) {
    return { success: false, message: "Não achei esse pacote. Recarregue a Loja e tente de novo." };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("open_pack", { target_pack: packId });
  // Pacote de várias skins (prêmio do mês): uma linha por skin, da mais rara para a mais comum; a 1ª é a da animação.
  const rows = (data ?? []).filter((item) => isPackRarity(item.rarity));
  const row = rows[0];
  if (error || !row || !isPackRarity(row.rarity)) {
    console.error("openPack: abertura falhou", error);
    return { success: false, message: "Não foi possível abrir o pacote. Confira a conexão e tente de novo." };
  }
  const garra = await readGarraGain(packId);
  // Sem `revalidatePath` aqui, de propósito: a resposta da action já traria a página inteira refeita (lenta, e podia remontar a tela
  // no meio da animação). A página só é atualizada ao fechar a abertura (`refreshAfterPack`).
  return {
    success: true,
    garra,
    pack: {
      skin: row.skin,
      rarity: row.rarity,
      wasDuplicate: row.was_duplicate,
      coinsAwarded: row.coins_awarded,
      items: rows.length > 1
        ? rows.flatMap((item) => (isPackRarity(item.rarity) ? [{ skin: item.skin, rarity: item.rarity, wasDuplicate: item.was_duplicate }] : []))
        : null,
    },
  };
}

/** Lê a Garra logo depois da abertura (a do banco, `settle_garra`, já entregou o Pacote Lendário se completou). */
async function readGarraGain(packId: string): Promise<GarraGain | null> {
  if (getLoginToday() < LOGIN_LAUNCH_DATE) return null;
  try {
    const [packs, arcadeDays] = await Promise.all([getMyPacks(), getMyArcadeDays()]);
    const opened = packs.find((pack) => pack.id === packId);
    if (!opened) return null;
    const points = garraPoints(opened);
    const after = garraTotal(packs, arcadeDays);
    const before = after - points;
    const completedNow = Math.floor(after / GARRA_GOAL) > Math.floor(before / GARRA_GOAL);
    // `getMyPacks` vem do mais novo para o mais antigo: o 1º Lendário fechado é o que acabou de sair.
    const legendaryPack = completedNow ? (packs.find((pack) => pack.source === "garra" && pack.openedAt === null) ?? null) : null;
    return { points, before, after, legendaryPack };
  } catch (error) {
    console.error("openPack: Garra não lida", error);
    return null;
  }
}

/** Chamada ao fechar a abertura do pacote: atualiza saldo, coleção e o ponto da Loja de uma vez. */
export async function refreshAfterPack(): Promise<void> {
  await requireActiveMembership("/loja");
  revalidatePath("/", "layout");
}
