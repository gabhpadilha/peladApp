import { after } from "next/server";
import { handleIncoming, type IncomingMessage } from "@/lib/whatsapp/bot";
import { hasWhatsAppEnv, isValidSignature } from "@/lib/whatsapp/client";

/**
 * Webhook do WhatsApp (API oficial da Meta). GET: a Meta confere o endereço com o token de verificação.
 * POST: mensagens recebidas; confere a assinatura, responde 200 na hora e trata depois (`after`), para a Meta não
 * reenviar. Público no `proxy.ts` (sem login).
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if (
    hasWhatsAppEnv() &&
    params.get("hub.mode") === "subscribe" &&
    params.get("hub.verify_token") === process.env.WHATSAPP_VERIFY_TOKEN
  ) {
    return new Response(params.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

type WebhookBody = {
  entry?: {
    changes?: {
      value?: {
        messages?: {
          id: string;
          from: string;
          type: string;
          text?: { body?: string };
          interactive?: { button_reply?: { id?: string; title?: string } };
          button?: { text?: string };
        }[];
      };
    }[];
  }[];
};

export async function POST(request: Request) {
  if (!hasWhatsAppEnv()) return new Response("Not configured", { status: 503 });
  const raw = await request.text();
  if (!isValidSignature(raw, request.headers.get("x-hub-signature-256"))) {
    return new Response("Invalid signature", { status: 401 });
  }

  let body: WebhookBody;
  try {
    body = JSON.parse(raw) as WebhookBody;
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  const messages: IncomingMessage[] = [];
  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      for (const message of change.value?.messages ?? []) {
        // Só texto e toque em botão; figurinha, áudio, foto etc. são ignorados (sem resposta, sem custo).
        const buttonId = message.interactive?.button_reply?.id ?? null;
        const text = message.text?.body ?? message.interactive?.button_reply?.title ?? message.button?.text ?? "";
        if (!text && !buttonId) continue;
        if (!/^[0-9]{10,15}$/.test(message.from)) continue;
        messages.push({ id: message.id, phone: message.from, text: text.slice(0, 500), buttonId });
      }
    }
  }

  after(async () => {
    for (const message of messages) await handleIncoming(message);
  });
  return new Response("OK", { status: 200 });
}
