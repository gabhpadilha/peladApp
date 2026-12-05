"use client";

import { useState, useTransition } from "react";
import { MAX_ARC_BADGES } from "@/components/badge-arc";
import type { Award, CardBadge } from "@/types/award";
import type { Player } from "@/types/player";
import { setCardBadges } from "../_actions/set-card-badges";
import { CardBadges } from "./card-badges";
import { CollectionGallery } from "./collection-gallery";

type BadgeCollectionProps = {
  player: Player;
  /** Mais recentes primeiro. */
  awards: Award[];
  isOwnProfile: boolean;
  shareableIds: readonly string[];
  publishableIds: readonly string[];
  groupName: string;
};

const toBadge = (award: Award): CardBadge => ({
  id: award.id,
  kind: award.kind,
  theme: award.theme,
  round: award.round,
  date: award.date,
});

/** A carta com as insígnias escolhidas e a estante, com a escolha guardada num lugar só (troca na hora e desfaz se o banco recusar). */
export function BadgeCollection({
  player,
  awards,
  isOwnProfile,
  shareableIds,
  publishableIds,
  groupName,
}: BadgeCollectionProps) {
  const [activeIds, setActiveIds] = useState<string[]>(() =>
    (player.badges ?? []).map((badge) => badge.id),
  );
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const awardById = new Map(awards.map((award) => [award.id, award]));
  const badges = activeIds.flatMap((id) => {
    const award = awardById.get(id);
    return award ? [toBadge(award)] : [];
  });

  function handleSave(next: string[]) {
    const previous = activeIds;
    setActiveIds(next);
    setError(null);
    startTransition(async () => {
      const result = await setCardBadges(next);
      if (!result.success) {
        setActiveIds(previous);
        setError(result.message);
      }
    });
  }

  const handleAdd = (awardId: string) => {
    if (activeIds.length < MAX_ARC_BADGES && !activeIds.includes(awardId))
      handleSave([...activeIds, awardId]);
  };
  const handleRemove = (awardId: string) =>
    handleSave(activeIds.filter((id) => id !== awardId));
  // Carta cheia: a nova entra no lugar da que sai.
  const handleReplace = (outId: string, inId: string) =>
    handleSave(activeIds.map((id) => (id === outId ? inId : id)));

  return (
    <>
      <CardBadges
        player={player}
        badges={badges}
        isOwnProfile={isOwnProfile}
        isPending={isPending}
        error={error}
        onRemove={handleRemove}
      />
      <CollectionGallery
        awards={awards}
        shareableIds={shareableIds}
        publishableIds={publishableIds}
        groupName={groupName}
        cardBadges={
          isOwnProfile
            ? {
                activeIds,
                isPending,
                onAdd: handleAdd,
                onRemove: handleRemove,
                onReplace: handleReplace,
              }
            : undefined
        }
      />
    </>
  );
}
