import "server-only";
import webpush from "web-push";
import { createAdminClient, hasAdminEnv } from "@/lib/supabase/admin";

/** O que aparece na notificação (o `sw.js` mostra `title` e `body` e, no toque, abre `url`). */
export type PushMessage = { title: string; body: string; url: string };

const GONE = new Set([404, 410]);

/** As chaves VAPID estão configuradas? Sem elas, nenhuma notificação sai (e nada quebra). */
export function hasPushEnv(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && hasAdminEnv());
}

let configured = false;
function configure() {
  if (configured) return;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:contato@canchaclub.com.br",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY as string,
    process.env.VAPID_PRIVATE_KEY as string,
  );
  configured = true;
}

/**
 * Manda uma notificação para os aparelhos dos jogadores (ids de `group_members`). Usa a chave secreta: chame só
 * depois de conferir quem pode disparar. Nunca lança: notificação é extra, falhar não pode desfazer a ação.
 */
export async function sendPushToMembers(memberIds: readonly string[], message: PushMessage): Promise<number> {
  if (memberIds.length === 0 || !hasPushEnv()) return 0;
  try {
    configure();
    const admin = createAdminClient();
    const { data: members, error: membersError } = await admin
      .from("group_members")
      .select("user_id")
      .in("id", [...memberIds])
      .is("deactivated_at", null);
    if (membersError) throw membersError;
    const userIds = [...new Set(members.map((member) => member.user_id))];
    if (userIds.length === 0) return 0;
    const { data: subscriptions, error } = await admin
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth")
      .in("user_id", userIds);
    if (error) throw error;

    const payload = JSON.stringify(message);
    const results = await Promise.allSettled(
      subscriptions.map((subscription) =>
        webpush.sendNotification(
          { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
          payload,
          { TTL: 60 * 60 * 24, urgency: "normal" },
        ),
      ),
    );
    // Inscrição que o navegador não aceita mais (permissão tirada, aparelho trocado): sai da tabela.
    const gone = subscriptions.filter((_, index) => {
      const result = results[index];
      return result.status === "rejected" && GONE.has((result.reason as { statusCode?: number })?.statusCode ?? 0);
    });
    if (gone.length > 0) await admin.from("push_subscriptions").delete().in("id", gone.map((subscription) => subscription.id));
    return results.filter((result) => result.status === "fulfilled").length;
  } catch (error) {
    console.error("sendPushToMembers", error);
    return 0;
  }
}
