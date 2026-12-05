"use client";

import { XIcon } from "lucide-react";
import { Badge } from "@/components/badge";
import { BadgeArc, MAX_ARC_BADGES } from "@/components/badge-arc";
import { UniformCard } from "@/components/card-grid";
import { PlayerCard } from "@/components/player-card";
import { SectionTitle } from "@/components/section-title";
import { Button } from "@/components/ui/button";
import { AWARD_LABELS, type CardBadge } from "@/types/award";
import type { Player } from "@/types/player";

type CardBadgesProps = {
  player: Player;
  /** Na ordem do arco. */
  badges: readonly CardBadge[];
  /** Coleção do próprio jogador: mostra as vagas livres e o botão de tirar. */
  isOwnProfile: boolean;
  isPending: boolean;
  error: string | null;
  onRemove: (awardId: string) => void;
};

/**
 * "Na sua carta" (Coleção, 2026-12-05): a carta do jogador com o arco das insígnias que ele escolheu (até 3) e, na dele, as vagas
 * livres tracejadas e um botão para tirar cada uma. Colocar é pela estante, tocando na insígnia.
 */
export function CardBadges({
  player,
  badges,
  isOwnProfile,
  isPending,
  error,
  onRemove,
}: CardBadgesProps) {
  if (!isOwnProfile && badges.length === 0) return null;
  const free = MAX_ARC_BADGES - badges.length;
  return (
    <section
      aria-labelledby="card-badges-title"
      className="flex flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <SectionTitle id="card-badges-title">
        {isOwnProfile ? "Na sua carta" : `Na carta de ${player.nickname}`}
      </SectionTitle>
      {isOwnProfile && (
        <p className="text-sm text-muted-foreground">
          {badges.length === 0
            ? `Escolha até ${MAX_ARC_BADGES} insígnias para aparecer em cima da sua carta. Toque numa insígnia da galeria.`
            : free > 0
              ? `${free === 1 ? "Falta 1 vaga" : `Faltam ${free} vagas`}. Toque numa insígnia da galeria para colocar.`
              : "Carta completa. Para trocar, toque numa insígnia da galeria."}
        </p>
      )}
      <div className="mx-auto w-full max-w-60">
        <BadgeArc badges={badges} showEmptySlots={isOwnProfile}>
          <UniformCard player={player}>
            <PlayerCard player={player} size="fill" />
          </UniformCard>
        </BadgeArc>
      </div>
      {isOwnProfile && badges.length > 0 && (
        <ul className="flex flex-col gap-2" aria-busy={isPending}>
          {badges.map((badge) => (
            <li
              key={badge.id}
              className="flex items-center gap-3 rounded-lg border bg-background px-3 py-1.5"
            >
              <Badge
                kind={badge.kind}
                theme={badge.theme}
                round={badge.round}
                date={badge.date}
                className="w-9 shrink-0"
              />
              <span className="min-w-0 flex-1 truncate text-sm font-medium">
                {AWARD_LABELS[badge.kind].title}{" "}
                <span className="text-muted-foreground tabular-nums">
                  · R{badge.round}
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isPending}
                onClick={() => onRemove(badge.id)}
                aria-label={`Tirar ${AWARD_LABELS[badge.kind].title} da carta`}
              >
                <XIcon aria-hidden />
                Tirar
              </Button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
