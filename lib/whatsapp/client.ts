import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createAdminClient, hasAdminEnv } from "@/lib/supabase/admin";

const GRAPH_VERSION = "v21.0";

/** Teto de mensagens do bot por mês (a cota grátis da Meta é de 1.000 por número). Mudou? Variável na Vercel. */
export const WHATSAPP_MONTHLY_CAP = Number(process.env.WHATSAPP_MONTHLY_CAP ?? 950);

/** O bot está configurado? Sem as variáveis, a rota não responde e o cartão em Eu some. */
export function hasWhatsAppEnv(): boolean {
  return Boolean(
    process.env.WHATSAPP_TOKEN &&
      process.env.WHATSAPP_PHONE_NUMBER_ID &&
      process.env.WHATSAPP_APP_SECRET &&
      process.env.WHATSAPP_VERIFY_TOKEN &&
      hasAdminEnv(),
  );
}

/** Confere a assinatura `X-Hub-Signature-256` que a Meta manda em cada chamada (HMAC do corpo com o segredo do app). */
export function isValidSignature(rawBody: string, header: string | null): boolean {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret || !header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest();
  const received = Buffer.from(header.slice("sha256=".length), "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export type OutgoingMessage =
  | { type: "text"; body: string }
  | { type: "buttons"; body: string; buttons: { id: string; title: string }[] };

/**
 * Manda uma mensagem do bot. Antes, reserva a mensagem no contador do mês: no teto, não manda (e devolve falso), para
 * a conta nunca sair da faixa grátis. Nunca lança.
 */
export async function sendWhatsApp(to: string, message: OutgoingMessage): Promise<boolean> {
  try {
    const admin = createAdminClient();
    const { data: reserved, error } = await admin.rpc("whatsapp_reserve_message", { cap: WHATSAPP_MONTHLY_CAP });
    if (error) throw error;
    if (!reserved) {
      console.warn("sendWhatsApp: teto do mês atingido, mensagem não enviada");
      return false;
    }
    const payload =
      message.type === "text"
        ? { type: "text", text: { body: message.body, preview_url: false } }
        : {
            type: "interactive",
            interactive: {
              type: "button",
              body: { text: message.body },
              action: { buttons: message.buttons.map((button) => ({ type: "reply", reply: button })) },
            },
          };
    const response = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` },
      body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, ...payload }),
    });
    if (!response.ok) {
      console.error("sendWhatsApp", response.status, await response.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("sendWhatsApp", error);
    return false;
  }
}
