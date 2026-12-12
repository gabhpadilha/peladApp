"use server";

import { z } from "zod";
import { requireUserId } from "@/lib/session";
import { createAdminClient, hasAdminEnv } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * Serviços de push dos navegadores (Chrome/Android/Edge novo, Firefox, Safari/iPhone, Edge antigo): o servidor só
 * manda notificação para eles, nunca para um endereço qualquer (revisão de segurança de 2026-12-12).
 */
const PUSH_SERVICE_HOSTS = ["fcm.googleapis.com", "android.googleapis.com", "push.services.mozilla.com", "push.apple.com", "notify.windows.com"];

function isKnownPushService(endpoint: string): boolean {
  const { hostname } = new URL(endpoint);
  return PUSH_SERVICE_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`));
}

const subscriptionSchema = z.object({
  endpoint: z.url().startsWith("https://").max(2000).refine(isKnownPushService),
  p256dh: z.string().min(1).max(200),
  auth: z.string().min(1).max(200),
});

export type PushSubscriptionResult = { success: true } | { success: false; message: string };

/**
 * Guarda a inscrição deste aparelho para receber notificações. Se o mesmo aparelho estava com outra conta (celular
 * emprestado), a inscrição passa para quem está logado agora: um aparelho, uma conta.
 */
export async function savePushSubscription(input: z.infer<typeof subscriptionSchema>): Promise<PushSubscriptionResult> {
  const userId = await requireUserId("/eu");
  const parsed = subscriptionSchema.safeParse(input);
  if (!parsed.success || !hasAdminEnv()) {
    return { success: false, message: "Não deu para ativar as notificações. Tente de novo." };
  }
  const admin = createAdminClient();
  await admin.from("push_subscriptions").delete().eq("endpoint", parsed.data.endpoint);
  const { error } = await admin.from("push_subscriptions").insert({ user_id: userId, ...parsed.data });
  if (error) {
    console.error("savePushSubscription", error);
    return { success: false, message: "Não deu para ativar as notificações. Confira a conexão e tente de novo." };
  }
  return { success: true };
}

/** Tira a inscrição deste aparelho (o jogador desativou as notificações). */
export async function removePushSubscription(endpoint: string): Promise<PushSubscriptionResult> {
  await requireUserId("/eu");
  const parsed = z.url().max(2000).safeParse(endpoint);
  if (!parsed.success) return { success: true };
  const supabase = await createClient();
  const { error } = await supabase.from("push_subscriptions").delete().eq("endpoint", parsed.data);
  if (error) {
    console.error("removePushSubscription", error);
    return { success: false, message: "Não deu para desativar. Confira a conexão e tente de novo." };
  }
  return { success: true };
}
