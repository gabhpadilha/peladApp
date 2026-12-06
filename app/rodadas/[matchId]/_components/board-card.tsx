"use client";

import { memo } from "react";
import Link from "next/link";
import { CheckIcon, PlusIcon } from "lucide-react";
import { OffPositionBadge } from "@/components/off-position-badge";
import { GoalsChip } from "./round-goals";
import { CardWithBadges } from "@/components/badge-arc";
import { PlayerCard } from "@/components/player-card";
import { cn } from "@/lib/utils";
import type { BoardPlayer } from "../_data-access/get-match-board";

/** Estado da nota do jogador logado para essa carta. */
export type RatingState = { kind: "idle" } | { kind: "partial"; filled: number; total: number } | { kind: "done"; average: number };

type BoardCardProps = {
  entry: BoardPlayer;
  /** `rate`: tocar abre as notas; `view`: tocar abre o perfil. */
  mode: "rate" | "view";
  rating: RatingState;
  onRate: (playerId: string) => void;
  /** Alguém do time tem insígnia: a carta guarda a faixa do arco, para as cartas do time ficarem alinhadas. */
  hasBand: boolean;
};

const CARD_CLASS =
  "block w-full rounded-xl outline-none transition-transform focus-visible:ring-3 focus-visible:ring-ring/60 active:scale-[0.97]";

/**
 * Selo logo abaixo da carta: nota dada, andamento ou convite para avaliar. Fica fora da
 * carta (antes cobria o rodapé com Ataque, Criação e Defesa nas cartas pequenas).
 */
function Badge({ entry, mode, rating }: Pick<BoardCardProps, "entry" | "mode" | "rating">) {
  const base =
    "relative z-10 mx-auto -mt-1 flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap shadow-sm tabular-nums";

  if (entry.roundScore !== null) {
    return (
      <span className={cn(base, "border-border bg-background font-display text-sm font-bold")}>
        {entry.roundScore}
        <span className="font-sans text-xs font-normal text-muted-foreground">na rodada</span>
      </span>
    );
  }
  if (mode !== "rate" || entry.isSelf) return null;

  // Já tem a nota do logado (enviada antes): só falta avaliar os outros.
  if (entry.isRatedByMe) {
    return (
      <span className={cn(base, "border-border bg-background/90 text-muted-foreground")}>
        <CheckIcon aria-hidden className="size-3" />
        Enviada
      </span>
    );
  }

  if (rating.kind === "done") {
    return (
      <span className={cn(base, "border-primary bg-primary font-display text-sm font-bold text-primary-foreground")}>
        <CheckIcon aria-hidden className="size-3.5" />
        {rating.average.toFixed(1).replace(".", ",")}
      </span>
    );
  }
  if (rating.kind === "partial") {
    return <span className={cn(base, "border-primary/60 bg-background text-primary")}>{rating.filled}/{rating.total}</span>;
  }
  return (
    <span className={cn(base, "border-border bg-background/90 text-muted-foreground")}>
      <PlusIcon aria-hidden className="size-3" />
      Avaliar
    </span>
  );
}

/** Mesmo selo? `RatingState` é recriado a cada render da mesa, então compara pelo valor. */
function isSameRating(a: RatingState, b: RatingState): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "partial" && b.kind === "partial") return a.filled === b.filled && a.total === b.total;
  if (a.kind === "done" && b.kind === "done") return a.average === b.average;
  return true;
}

/**
 * Carta de um atleta na mesa tática.
 *
 * Performance: `memo` com comparação do selo pelo valor. Cada passo de um slider
 * na folha de notas muda o estado da mesa; antes, isso re-renderizava as 10–14
 * cartas (SVG pesado, com foto e máscaras) dos dois times. Agora só a carta cujo
 * selo mudou é re-renderizada. `entry` vem da página (estável) e `onRate` é o
 * `setState` do React (estável).
 */
export const BoardCard = memo(function BoardCard({ entry, mode, rating, onRate, hasBand }: BoardCardProps) {
  const { player, isSelf } = entry;
  const isOffPosition = entry.playsInGoal !== null;
  const content = (
    <span className="relative block w-full">
      <CardWithBadges badges={player.badges} hasBand={hasBand}>
        {/* O selo "Você" fica no topo da carta, embaixo do arco das insígnias (não por cima delas). */}
        <span className="relative block">
          <PlayerCard player={player} size="fill" />
          {(isSelf || isOffPosition) && (
            <span className="absolute -top-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1">
              {isSelf && (
                <span className="rounded-full bg-primary px-1.5 py-px text-xs font-semibold text-primary-foreground">
                  Você
                </span>
              )}
              {isOffPosition && <OffPositionBadge role={entry.role} />}
            </span>
          )}
        </span>
      </CardWithBadges>
      <Badge entry={entry} mode={mode} rating={rating} />
      {entry.goal?.isConfirmed && <GoalsChip goals={entry.goal.goals} />}
    </span>
  );

  if (mode === "rate" && !isSelf && !entry.isRatedByMe) {
    return (
      <button
        type="button"
        onClick={() => onRate(player.id)}
        aria-label={`Avaliar ${player.nickname}`}
        className={CARD_CLASS}
      >
        {content}
      </button>
    );
  }
  return (
    <Link href={`/jogadores/${player.id}`} aria-label={`Perfil de ${player.nickname}`} className={CARD_CLASS}>
      {content}
    </Link>
  );
}, (previous, next) =>
  previous.entry === next.entry &&
  previous.mode === next.mode &&
  previous.onRate === next.onRate &&
  previous.hasBand === next.hasBand &&
  isSameRating(previous.rating, next.rating));
