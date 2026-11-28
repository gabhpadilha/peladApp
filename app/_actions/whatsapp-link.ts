"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireUserId } from "@/lib/session";
import { createAdminClient, hasAdminEnv } from "@/lib/supabase/admin";

export type WhatsAppLinkCodeResult = { success: true; code: string } | { success: false; message: string };

const CODE_MINUTES = 30;

/** Gera o código que o jogador manda para o bot ("CANCHA 123456") para ligar o WhatsApp dele à conta. Vale 30 minutos. */
export async function createWhatsAppLinkCode(): Promise<WhatsAppLinkCodeResult> {
  const userId = await requireUserId("/eu");
  if (!hasAdminEnv()) return { success: false, message: "Não deu para gerar o código agora. Tente de novo." };
  const admin = createAdminClient();
  const expiresAt = new Date(Date.now() + CODE_MINUTES * 60 * 1000).toISOString();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const { error } = await admin.from("whatsapp_link_codes").upsert({ user_id: userId, code, expires_at: expiresAt });
    if (!error) return { success: true, code };
    console.error("createWhatsAppLinkCode", error);
  }
  return { success: false, message: "Não deu para gerar o código agora. Tente de novo." };
}

/** Desliga o WhatsApp da própria conta (o bot para de responder esse número). */
export async function unlinkWhatsApp(): Promise<{ success: boolean; message?: string }> {
  const userId = await requireUserId("/eu");
  if (!hasAdminEnv()) return { success: false, message: "Não deu para desligar agora. Tente de novo." };
  const admin = createAdminClient();
  const { data: link } = await admin.from("whatsapp_links").select("phone").eq("user_id", userId).maybeSingle();
  await admin.from("whatsapp_links").delete().eq("user_id", userId);
  if (link) await admin.from("whatsapp_sessions").delete().eq("phone", link.phone);
  revalidatePath("/eu");
  return { success: true };
}
