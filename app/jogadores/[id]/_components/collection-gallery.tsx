"use client";

import { useState } from "react";
import { CardGrid, CardGridTile, UniformCard } from "@/components/card-grid";
import { PlayerCard } from "@/components/player-card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { SectionTitle } from "@/components/section-title";
import { CARD_THEME_LABELS } from "@/lib/card-themes";
import { formatShortDate } from "@/lib/format-date";
import { PublishAwardButton } from "@/app/comunidade/_components/publish-award-button";
import { ShareAwardButton } from "./share-award-button";
import { cn } from "@/lib/utils";
import { AWARD_KINDS, AWARD_LABELS, formatAwardResult, type Award, type AwardKind } from "@/types/award";
import { AWARD_ICONS } from "@/components/award-icons";

type Filter = "all" | AwardKind;

type CollectionGalleryProps = {
  /** Mais recentes primeiro. */
  awards: Award[];
  /** Cartas que o jogador logado ainda pode compartilhar. */
  shareableIds: readonly string[];
  /** Cartas que o dono pode publicar no feed da comunidade. */
  publishableIds?: readonly string[];
  groupName: string;
};

type AwardGroup = { key: string; label: string; awards: Award[] };

/** Agrupa por evento e ano ("Halloween 2026", "Clássica 2026"), na ordem em que chegam. */
function groupByEvent(awards: readonly Award[]): AwardGroup[] {
  const groups = new Map<string, AwardGroup>();
  for (const award of awards) {
    const year = award.date.slice(0, 4);
    const key = `${award.theme}-${year}`;
    const group = groups.get(key) ?? { key, label: `${CARD_THEME_LABELS[award.theme]} ${year}`, awards: [] };
    group.awards.push(award);
    groups.set(key, group);
  }
  return [...groups.values()];
}

/**
 * Galeria filtrável das cartas especiais, agrupada por evento. Mesmo padrão de Eu → Minhas cartas e da Loja (2026-12-01): filtros
 * sem rolar para o lado, 3 cartas por linha, o nome do prêmio pequeno em cima (a rodada já está na faixa da carta), e o resto (data, resultado,
 * compartilhar e publicar) no painel que abre ao tocar na carta.
 */
export function CollectionGallery({ awards, shareableIds, publishableIds = [], groupName }: CollectionGalleryProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const visible = filter === "all" ? awards : awards.filter((award) => award.kind === filter);
  const groups = groupByEvent(visible);
  const opened = awards.find((award) => award.id === openId) ?? null;

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "Todas", count: awards.length },
    // Só os prêmios que o atleta já tem, mais o filtro ativo.
    ...AWARD_KINDS.map((kind) => ({
      key: kind,
      label: AWARD_LABELS[kind].title,
      count: awards.filter((award) => award.kind === kind).length,
    })).filter((option) => option.count > 0 || option.key === filter),
  ];

  return (
    <section aria-labelledby="gallery-title" className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <SectionTitle id="gallery-title">Galeria</SectionTitle>

      {/* Filtros numa grade, sem rolar para o lado: "Todas" e o ícone de cada prêmio com a contagem (o nome vai no leitor de tela). */}
      <div role="group" aria-label="Filtrar por prêmio" className="grid grid-cols-6 gap-2">
        {filters.map((option) => {
          const isActive = option.key === filter;
          const Icon = option.key === "all" ? null : AWARD_ICONS[option.key];
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={isActive}
              aria-label={Icon ? `${option.label}: ${option.count}` : undefined}
              onClick={() => setFilter(isActive ? "all" : option.key)}
              className={cn(
                "flex h-11 min-w-0 items-center justify-center gap-0.5 rounded-full border px-1 text-sm font-semibold whitespace-nowrap transition-colors",
                isActive ? "border-primary bg-primary text-primary-foreground" : "bg-background text-foreground",
                option.key === "all" && "col-span-2",
              )}
            >
              {Icon ? <Icon aria-hidden className="size-3.5 shrink-0" /> : option.label}
              <span className={cn("tabular-nums", isActive ? "text-primary-foreground/70" : "text-muted-foreground")}>{option.count}</span>
            </button>
          );
        })}
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-muted-foreground">Ainda sem cartas desse prêmio. Quem sabe na próxima rodada.</p>
      ) : (
        groups.map((group) => (
          <div key={group.key} className="flex flex-col gap-2">
            <h3 className="flex items-baseline gap-2">
              <span className="font-display text-lg font-bold tracking-wide uppercase">{group.label}</span>
              <span className="text-sm text-muted-foreground tabular-nums">{group.awards.length}</span>
            </h3>
            <CardGrid>
              {group.awards.map((award) => (
                <CardGridTile
                  key={award.id}
                  name={AWARD_LABELS[award.kind].title}
                  label={`${AWARD_LABELS[award.kind].title}, rodada ${award.round}`}
                  onSelect={() => setOpenId(award.id)}
                >
                  <UniformCard player={award.card} award={award}>
                    <PlayerCard player={award.card} award={award} size="fill" />
                  </UniformCard>
                </CardGridTile>
              ))}
            </CardGrid>
          </div>
        ))
      )}

      <Sheet open={opened !== null} onOpenChange={(isOpen) => !isOpen && setOpenId(null)}>
        <SheetContent side="bottom" className="mx-auto max-h-[92dvh] w-full max-w-md gap-0 overflow-y-auto rounded-t-2xl">
          {opened && (
            <div className="flex flex-col gap-4 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <SheetHeader className="items-center gap-1.5 p-0 text-center">
                <div className="w-48 py-2">
                  <UniformCard player={opened.card} award={opened}>
                    <PlayerCard player={opened.card} award={opened} size="fill" />
                  </UniformCard>
                </div>
                <SheetTitle className="font-display text-2xl leading-none font-extrabold uppercase">
                  {AWARD_LABELS[opened.kind].title}
                </SheetTitle>
                <SheetDescription className="tabular-nums">
                  Rodada {opened.round} · {formatShortDate(opened.date)} · {formatAwardResult(opened)}
                </SheetDescription>
                <span className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Carta {CARD_THEME_LABELS[opened.theme]} {opened.date.slice(0, 4)}
                </span>
              </SheetHeader>
              {(shareableIds.includes(opened.id) || publishableIds.includes(opened.id)) && (
                <div className="flex flex-col items-stretch gap-2">
                  {shareableIds.includes(opened.id) && <ShareAwardButton award={opened} groupName={groupName} />}
                  {publishableIds.includes(opened.id) && <PublishAwardButton awardId={opened.id} />}
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </section>
  );
}
