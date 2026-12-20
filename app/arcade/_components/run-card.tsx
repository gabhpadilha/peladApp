import Image from "next/image";
import Link from "next/link";
import { ARCADE_KIND_LABEL, ARCADE_LIVES, ARCADE_RUNS_PER_DAY, formatPoints, type ArcadeKind } from "@/lib/arcade";
import { cn } from "@/lib/utils";

const COVER: Record<ArcadeKind, string> = { penalti: "/arcade/capa-penalti.webp", falta: "/arcade/capa-falta.webp" };

/** As 3 vidas da run, como bolinhas. */
export function ArcadeLives({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-1", className)} aria-label={`${ARCADE_LIVES} vidas`}>
      {Array.from({ length: ARCADE_LIVES }, (_, index) => (
        <svg key={index} viewBox="0 0 24 24" aria-hidden className="size-4">
          <circle cx="12" cy="12" r="10" fill="#fff" stroke="#111" strokeWidth="1" />
          <path d="M12 8 15.8 10.8 14.4 15.2H9.6L8.2 10.8Z" fill="#111" />
        </svg>
      ))}
    </span>
  );
}

/** Cartão de uma run: capa, runs que valem hoje, recorde e o botão de jogar (depois das 3, treino livre). */
export function RunCard({ kind, runsLeft, record }: { kind: ArcadeKind; runsLeft: number; record: number }) {
  const label = ARCADE_KIND_LABEL[kind].toLowerCase();
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="relative h-36">
        <Image src={COVER[kind]} alt="" fill sizes="(min-width: 640px) 336px, 100vw" className="object-cover object-[50%_30%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
        <div className="absolute right-4 bottom-2 left-4 flex items-end justify-between">
          <p className="font-display text-2xl font-bold tracking-wide uppercase">Run de {label}</p>
          <ArcadeLives className="mb-1.5" />
        </div>
      </div>
      <div className="flex flex-col gap-3 p-4 pt-2">
        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>
            Runs de hoje: <b className="font-display text-base text-foreground tabular-nums">{runsLeft}</b> de {ARCADE_RUNS_PER_DAY}
          </span>
          <span>
            Recorde: <b className="font-display text-base text-foreground tabular-nums">{formatPoints(record)}</b> pts
          </span>
        </div>
        <Link
          href={`/arcade/jogar?modo=${kind}`}
          className={cn(
            "inline-flex h-11 items-center justify-center rounded-lg text-base transition-colors",
            runsLeft > 0
              ? "bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
              : "bg-muted font-medium hover:bg-muted/70",
          )}
        >
          {runsLeft > 0 ? `Começar run de ${label}` : "Treino livre (sem prêmio)"}
        </Link>
      </div>
    </div>
  );
}
