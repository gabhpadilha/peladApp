"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const SEEN_KEY = "cancha-arcade-balao";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}
// No servidor (e antes de montar) o balão fica escondido; só o navegador sabe se já foi visto.
const readSeen = () => window.localStorage.getItem(SEEN_KEY) !== null;
const readSeenOnServer = () => true;

/** Ícone do Arcade: gol com rede e a bola no canto. */
export function GoalNetIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 18V6.5h19V18" />
      <path d="M5.5 6.5v8.5M9 6.5v8.5M12.5 6.5v8.5M16 6.5v8.5M2.5 10.5h19M2.5 14.5h19" strokeWidth="0.9" opacity=".55" />
      <circle cx="17" cy="17.8" r="3.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Botão "Arcade" no cabeçalho (decisão do dono em 2026-12-20: com a palavra escrita, nunca "Jogar", para não confundir com a
 * partida real). Bolinha enquanto houver séries valendo hoje; balão uma vez só, na primeira vez.
 */
export function ArcadeHeaderButton({ hasRuns }: { hasRuns: boolean }) {
  const pathname = usePathname();
  const isSeen = useSyncExternalStore(subscribe, readSeen, readSeenOnServer);
  const [isDismissed, setIsDismissed] = useState(false);
  const isCurrent = pathname.startsWith("/arcade");
  const showBubble = !isSeen && !isDismissed && !isCurrent;

  function dismiss() {
    window.localStorage.setItem(SEEN_KEY, "1");
    setIsDismissed(true);
  }

  return (
    <div className="relative">
      <Link
        href="/arcade"
        onClick={dismiss}
        aria-current={isCurrent ? "page" : undefined}
        aria-label={hasRuns ? "Cancha Arcade · séries de hoje disponíveis" : "Cancha Arcade"}
        className={cn(
          "relative inline-flex h-9 items-center gap-1.5 rounded-full border border-primary/30 pr-3 pl-2.5 text-sm font-semibold text-primary transition-colors",
          isCurrent ? "bg-primary/20" : "bg-primary/10 hover:bg-primary/20",
        )}
      >
        <GoalNetIcon className="size-5" />
        Arcade
        {hasRuns && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-primary ring-2 ring-background" />}
      </Link>
      {showBubble && (
        <div className="absolute top-[calc(100%+10px)] right-0 z-30 w-64 rounded-lg border border-primary/40 bg-card p-3 text-sm shadow-lg">
          <span aria-hidden className="absolute -top-1.5 right-8 size-3 rotate-45 border-t border-l border-primary/40 bg-card" />
          <p className="font-semibold text-primary">Novo: Cancha Arcade</p>
          <p className="mt-0.5 text-muted-foreground">Um minigame de pênalti e falta. Bata a sua série do dia aqui.</p>
          <button type="button" onClick={dismiss} className="mt-2 h-9 w-full rounded-md bg-muted text-sm font-medium">
            Entendi
          </button>
        </div>
      )}
    </div>
  );
}
