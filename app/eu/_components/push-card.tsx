"use client";

import { useEffect, useState, useTransition } from "react";
import { BellIcon, BellOffIcon } from "lucide-react";
import { removePushSubscription, savePushSubscription } from "@/app/_actions/push-subscription";
import { Button } from "@/components/ui/button";

type PushState = "loading" | "unsupported" | "ios-install" | "denied" | "off" | "on";

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

/** Chave pública VAPID (base64url) no formato que o navegador pede. */
function toKey(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let index = 0; index < raw.length; index++) bytes[index] = raw.charCodeAt(index);
  return bytes;
}

function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function detect(): PushState {
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (!supported) return isIos() ? "ios-install" : "unsupported";
  if (Notification.permission === "denied") return "denied";
  return "loading";
}

/**
 * "Notificações" (página Eu, 2026-11-28): ativa neste aparelho os avisos de rodada aberta, lembrete do organizador e
 * rodada fechada. No iPhone só funciona com o app instalado na tela de início (iOS 16.4+).
 */
export function PushCard({ bare = false }: { bare?: boolean }) {
  const [state, setState] = useState<PushState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let isCancelled = false;
    Promise.resolve()
      .then(async (): Promise<PushState> => {
        const initial = detect();
        if (initial !== "loading") return initial;
        const registration = await navigator.serviceWorker.ready;
        return (await registration.pushManager.getSubscription()) ? "on" : "off";
      })
      .catch((): PushState => "unsupported")
      .then((next) => {
        if (!isCancelled) setState(next);
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  function handleEnable() {
    setError(null);
    startTransition(async () => {
      try {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          setState(permission === "denied" ? "denied" : "off");
          return;
        }
        const registration = await navigator.serviceWorker.ready;
        const subscription =
          (await registration.pushManager.getSubscription()) ??
          (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(PUBLIC_KEY) }));
        const json = subscription.toJSON();
        const result = await savePushSubscription({
          endpoint: subscription.endpoint,
          p256dh: json.keys?.p256dh ?? "",
          auth: json.keys?.auth ?? "",
        });
        if (!result.success) {
          setError(result.message);
          return;
        }
        setState("on");
      } catch (enableError) {
        console.error("PushCard", enableError);
        setError("Não deu para ativar neste aparelho. Tente de novo.");
      }
    });
  }

  function handleDisable() {
    setError(null);
    startTransition(async () => {
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
          await removePushSubscription(subscription.endpoint);
          await subscription.unsubscribe();
        }
        setState("off");
      } catch (disableError) {
        console.error("PushCard", disableError);
        setError("Não deu para desativar. Tente de novo.");
      }
    });
  }

  if (!PUBLIC_KEY) return null;

  const description = (
    <p className="text-sm text-muted-foreground">
      {state === "on"
        ? "Ligadas neste aparelho: rodada aberta, lembrete para votar e rodada fechada."
        : "Avisamos quando a rodada abrir, quando faltar o seu voto e quando ela fechar."}
    </p>
  );

  // `bare`: dentro da linha "Notificações" da lista da conta (Eu, 2026-12-01), sem caixa nem título próprios.
  return (
    <section aria-labelledby={bare ? undefined : "push-title"} className={bare ? "flex flex-col gap-3" : "flex flex-col gap-3 rounded-xl border bg-card p-4"}>
      {bare ? description : <div className="flex items-start gap-3">
        {state === "on" ? (
          <BellIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
        ) : (
          <BellOffIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        )}
        <div className="min-w-0">
          <h2 id="push-title" className="font-display text-lg font-bold tracking-wide uppercase">
            Notificações
          </h2>
          {description}
        </div>
      </div>}
      {state === "ios-install" && (
        <p className="rounded-lg bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
          No iPhone, primeiro instale o app: no Safari, toque em Compartilhar → «Adicionar à Tela de Início» e abra o Cancha
          Club pelo ícone. Depois volte aqui.
        </p>
      )}
      {state === "unsupported" && <p className="text-sm text-muted-foreground">Este navegador não recebe notificações.</p>}
      {state === "denied" && (
        <p className="text-sm text-muted-foreground">
          As notificações estão bloqueadas para o Cancha Club. Libere nos ajustes do navegador (ou do celular) e volte aqui.
        </p>
      )}
      {state === "off" && (
        <Button className="h-11 text-base" disabled={isPending} onClick={handleEnable}>
          {isPending ? "Ativando…" : "Ativar notificações"}
        </Button>
      )}
      {state === "on" && (
        <Button variant="outline" className="h-11" disabled={isPending} onClick={handleDisable}>
          {isPending ? "Desativando…" : "Desativar neste aparelho"}
        </Button>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}
