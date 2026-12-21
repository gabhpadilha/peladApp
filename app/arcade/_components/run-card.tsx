import Image from "next/image";
import Link from "next/link";
import { PlayIcon, TrophyIcon } from "lucide-react";
import { ARCADE_KIND_LABEL, ARCADE_LIVES, ARCADE_RUNS_PER_DAY, formatPoints, type ArcadeKind } from "@/lib/arcade";
import { cn } from "@/lib/utils";

const COVER: Record<ArcadeKind, { src: string; position: string }> = {
  penalti: { src: "/arcade/capa-penalti.webp", position: "object-[50%_20%]" },
  falta: { src: "/arcade/capa-falta.webp", position: "object-[50%_0%]" },
};

const SERIES: Record<ArcadeKind, string> = { penalti: "pênaltis", falta: "faltas" };

const TAGLINE: Record<ArcadeKind, string> = {
  penalti: "Cara a cara com o goleiro, da marca dos 11 metros.",
  falta: "Passe pela barreira e acerte o canto.",
};

/** Bola de futebol: o ícone de cada chance. */
export function BallIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <circle cx="12" cy="12" r="10" fill="#fff" stroke="#111" strokeWidth="1" />
      <path d="M12 8 15.8 10.8 14.4 15.2H9.6L8.2 10.8Z" fill="#111" />
    </svg>
  );
}

/** As 3 chances da série, como bolinhas. */
export function ArcadeLives({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-1", className)} aria-label={`${ARCADE_LIVES} chances`}>
      {Array.from({ length: ARCADE_LIVES }, (_, index) => (
        <BallIcon key={index} className="size-4 drop-shadow" />
      ))}
    </span>
  );
}

/** Séries que valem moedas hoje, em tracinhos: cheio = ainda dá para jogar. */
function RunsLeft({ runsLeft }: { runsLeft: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-white/70">Séries valendo hoje</span>
      <span className="flex items-center gap-2">
        <span className="flex gap-1" aria-hidden>
          {Array.from({ length: ARCADE_RUNS_PER_DAY }, (_, index) => (
            <span
              key={index}
              className={cn("h-1.5 w-5 rounded-full", index < runsLeft ? "bg-primary shadow-[0_0_8px] shadow-primary/60" : "bg-white/20")}
            />
          ))}
        </span>
        <span className="font-display text-lg leading-none font-bold tabular-nums">
          {runsLeft}
          <span className="text-sm font-semibold text-white/60">/{ARCADE_RUNS_PER_DAY}</span>
        </span>
      </span>
    </div>
  );
}

/**
 * Cartão de um modo do Arcade: a capa do jogo de fundo, nome grande, séries valendo hoje, recorde e o botão de jogar.
 * Depois das 3 séries do dia, o botão vira treino (sem moedas).
 */
export function RunCard({ kind, runsLeft, record }: { kind: ArcadeKind; runsLeft: number; record: number }) {
  const label = ARCADE_KIND_LABEL[kind];
  const canEarn = runsLeft > 0;
  return (
    <article className="group relative isolate flex min-h-96 flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-card text-white shadow-lg shadow-black/30">
      <Image
        src={COVER[kind].src}
        alt=""
        fill
        sizes="(min-width: 640px) 336px, 100vw"
        className={cn("-z-20 object-cover", COVER[kind].position)}
      />
      {/* Escurece de baixo para cima, para o texto ler sobre o gramado. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black from-30% via-black/55 via-55% to-black/0 to-80%" />
      <div className="absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-black/60 to-transparent" />

      <div className="absolute inset-x-4 top-4 flex items-center justify-between">
        <span className="rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold tracking-wide uppercase backdrop-blur-sm">
          Série de {SERIES[kind]}
        </span>
        <ArcadeLives />
      </div>

      <div className="flex flex-col gap-4 p-4 pt-40">
        <div>
          <h2 className="font-display text-5xl leading-[0.85] font-extrabold tracking-tight uppercase">{label}</h2>
          <p className="mt-2 text-sm text-white/75">{TAGLINE[kind]}</p>
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-white/15 pt-3">
          <RunsLeft runsLeft={runsLeft} />
          <div className="flex flex-col items-end gap-1.5">
            <span className="flex items-center gap-1 text-xs text-white/70">
              <TrophyIcon aria-hidden className="size-3.5 text-amber-300" />
              Seu recorde
            </span>
            <span className="font-display text-lg leading-none font-bold tabular-nums">
              {formatPoints(record)} <span className="text-sm font-semibold text-white/60">pts</span>
            </span>
          </div>
        </div>

        <Link
          href={`/arcade/jogar?modo=${kind}`}
          className={cn(
            "inline-flex h-12 items-center justify-center gap-2 rounded-xl text-base font-semibold transition-[transform,background-color] duration-150 ease-out select-none active:scale-[0.97]",
            canEarn
              ? "bg-primary text-primary-foreground shadow-[0_6px_24px_-6px] shadow-primary/60 hover:bg-primary/90"
              : "bg-white/12 text-white backdrop-blur-sm hover:bg-white/20",
          )}
        >
          <PlayIcon aria-hidden className="size-4 fill-current" />
          {canEarn ? `Bater série de ${SERIES[kind]}` : "Treinar (sem moedas)"}
        </Link>
      </div>
    </article>
  );
}
