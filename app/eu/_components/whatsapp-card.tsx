"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MessageCircleIcon } from "lucide-react";
import { createWhatsAppLinkCode, unlinkWhatsApp } from "@/app/_actions/whatsapp-link";
import { Button } from "@/components/ui/button";

const BOT_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_BOT_NUMBER ?? "").replace(/\D/g, "");

type WhatsAppCardProps = {
  /** Final do número já ligado (ex.: "1234"), ou `null` sem vínculo. */
  linkedEnding: string | null;
};

/**
 * "WhatsApp" (página Eu, 2026-11-28): liga o número da pessoa ao bot de votação. O app gera um código e abre o WhatsApp
 * com a mensagem pronta ("CANCHA 123456"); o bot confere e responde. Depois, é só mandar mensagem ao bot quando tiver
 * rodada: ele pergunta os gols e uma nota por colega.
 */
export function WhatsAppCard({ linkedEnding }: WhatsAppCardProps) {
  const router = useRouter();
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!BOT_NUMBER) return null;

  function handleCreateCode() {
    setError(null);
    startTransition(async () => {
      const result = await createWhatsAppLinkCode();
      if (result.success) setCode(result.code);
      else setError(result.message);
    });
  }

  function handleUnlink() {
    setError(null);
    startTransition(async () => {
      const result = await unlinkWhatsApp();
      if (!result.success) setError(result.message ?? "Não deu para desligar. Tente de novo.");
      else {
        setCode(null);
        router.refresh();
      }
    });
  }

  const voteLink = `https://wa.me/${BOT_NUMBER}?text=${encodeURIComponent("votar")}`;

  return (
    <section aria-labelledby="whatsapp-title" className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex items-start gap-3">
        <MessageCircleIcon aria-hidden className={linkedEnding ? "mt-0.5 size-5 shrink-0 text-primary" : "mt-0.5 size-5 shrink-0 text-muted-foreground"} />
        <div className="min-w-0">
          <h2 id="whatsapp-title" className="font-display text-lg font-bold tracking-wide uppercase">
            Votar pelo WhatsApp
          </h2>
          <p className="text-sm text-muted-foreground">
            {linkedEnding
              ? `Ligado ao número terminado em ${linkedEnding}. Quando tiver rodada, mande uma mensagem para o bot: ele pergunta seus gols e uma nota para cada colega.`
              : "Liga o seu WhatsApp e vote mandando só os números: seus gols e uma nota para cada colega. O voto no Gol da Rodada continua no app."}
          </p>
        </div>
      </div>

      {linkedEnding ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild className="h-11 text-base sm:flex-1">
            <a href={voteLink} target="_blank" rel="noreferrer">
              Abrir o bot
            </a>
          </Button>
          <Button variant="outline" className="h-11" disabled={isPending} onClick={handleUnlink}>
            {isPending ? "Desligando…" : "Desligar"}
          </Button>
        </div>
      ) : code ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm">
            Toque no botão abaixo e envie a mensagem que já vem pronta: <strong className="font-mono">CANCHA {code}</strong>. O código vale 30 minutos.
          </p>
          <Button asChild className="h-11 text-base">
            <a href={`https://wa.me/${BOT_NUMBER}?text=${encodeURIComponent(`CANCHA ${code}`)}`} target="_blank" rel="noreferrer">
              Abrir o WhatsApp e enviar
            </a>
          </Button>
          <Button variant="ghost" className="h-11" onClick={() => router.refresh()}>
            Já enviei
          </Button>
        </div>
      ) : (
        <Button className="h-11 text-base" disabled={isPending} onClick={handleCreateCode}>
          {isPending ? "Gerando…" : "Ligar meu WhatsApp"}
        </Button>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}
