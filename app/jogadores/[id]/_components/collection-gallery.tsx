"use client";

import { useState } from "react";
import { CheckIcon, ChevronDownIcon, PlusIcon, XIcon } from "lucide-react";
import { Badge } from "@/components/badge";
import { MAX_ARC_BADGES } from "@/components/badge-arc";
import { BadgeTile } from "@/components/badge-tile";
import { Button } from "@/components/ui/button";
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
  /** Só na Coleção do próprio jogador: colocar e tirar insígnias da carta. */
  cardBadges?: {
    /** Na ordem do arco. */
    activeIds: readonly string[];
    isPending: boolean;
    onAdd: (awardId: string) => void;
    onRemove: (awardId: string) => void;
    onReplace: (outId: string, inId: string) => void;
  };
};

type AwardGroup = { key: string; label: string; awards: Award[] };

const MONTH_NAMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
/** Meses abertos ao chegar na galeria (os mais recentes); os outros ficam fechados até o toque. */
const OPEN_MONTHS = 2;

/**
 * Agrupa por mês do jogo ("Maio 2028"), do mais novo para o mais antigo. Era por evento e ano até 2026-12-01: com muitos meses
 * sem tema, o grupo "Clássica" juntava dezenas de cartas iguais e o Time do Mês de dezembro (carta Clássica) furava a ordem.
 */
function groupByMonth(awards: readonly Award[]): AwardGroup[] {
  const groups = new Map<string, AwardGroup>();
  for (const award of awards) {
    const key = award.date.slice(0, 7);
    const group = groups.get(key) ?? { key, label: `${MONTH_NAMES[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`, awards: [] };
    group.awards.push(award);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => b.key.localeCompare(a.key));
}

/**
 * Galeria filtrável das insígnias, agrupada por mês (os 2 mais recentes abertos, os outros fechados). Mesmo padrão de Eu → Minhas skins e da Loja (2026-12-01): filtros
 * sem rolar para o lado, 3 cartas por linha, o nome do prêmio pequeno em cima (a rodada já está na faixa da carta), e o resto (data, resultado,
 * compartilhar e publicar) no painel que abre ao tocar na carta.
 */
export function CollectionGallery({ awards, shareableIds, publishableIds = [], groupName, cardBadges }: CollectionGalleryProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const visible = filter === "all" ? awards : awards.filter((award) => award.kind === filter);
  const groups = groupByMonth(visible);
  // Mês aberto ou fechado pelo toque; sem toque, vale o padrão (os mais recentes abertos; com filtro, todos, porque a lista é curta).
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const isOpen = (key: string, index: number) => toggled[key] ?? (filter !== "all" || index < OPEN_MONTHS);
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
        <div className="flex flex-col gap-3">
          {groups.map((group, index) => {
            const open = isOpen(group.key, index);
            const kinds = [...new Set(group.awards.map((award) => award.kind))];
            return (
              <div key={group.key} className="flex flex-col gap-2">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setToggled((current) => ({ ...current, [group.key]: !open }))}
                  className="flex h-11 items-center gap-2 text-left"
                >
                  <span className="font-display text-lg font-bold tracking-wide uppercase">{group.label}</span>
                  <span className="text-sm text-muted-foreground tabular-nums">{group.awards.length}</span>
                  {/* Fechado: os ícones dos prêmios do mês, para lembrar o que tem lá sem abrir. */}
                  {!open && (
                    <span aria-hidden className="ml-1 flex min-w-0 items-center gap-1.5 overflow-hidden text-muted-foreground">
                      {kinds.map((kind) => {
                        const Icon = AWARD_ICONS[kind];
                        return <Icon key={kind} className="size-3.5 shrink-0" />;
                      })}
                    </span>
                  )}
                  <ChevronDownIcon
                    aria-hidden
                    className={cn("ml-auto size-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
                  />
                </button>
                {/* Só monta as cartas do mês aberto: com muitos meses, o celular não carrega dezenas de cartas animadas fora da tela. */}
                {/* Estante de insígnias (2026-12-05): com o halo e as peças flutuando, 3 por linha no celular, o halo do mesmo tamanho em todas. */}
                {open && (
                  <ul className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-5 lg:grid-cols-7">
                    {group.awards.map((award) => (
                      <li key={award.id}>
                        <button
                          type="button"
                          aria-label={`${AWARD_LABELS[award.kind].title}, rodada ${award.round}${cardBadges?.activeIds.includes(award.id) ? ", na carta" : ""}`}
                          onClick={() => setOpenId(award.id)}
                          className="relative flex w-full flex-col items-center gap-1 transition-transform active:scale-[0.96]"
                        >
                          <BadgeTile badge={award} className="w-full" />
                          {/* Na carta: selo lima no canto, para achar na estante as que estão em uso. */}
                          {cardBadges?.activeIds.includes(award.id) && (
                            <span
                              aria-hidden
                              className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-card"
                            >
                              <CheckIcon className="size-3.5" strokeWidth={3} />
                            </span>
                          )}
                          <span className="w-full truncate text-center text-xs leading-tight text-muted-foreground">
                            {AWARD_LABELS[award.kind].title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Sheet open={opened !== null} onOpenChange={(isOpen) => !isOpen && setOpenId(null)}>
        <SheetContent side="bottom" className="mx-auto max-h-[92dvh] w-full max-w-md gap-0 overflow-y-auto rounded-t-2xl">
          {opened && (
            <div className="flex flex-col gap-4 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <SheetHeader className="items-center gap-1.5 p-0 text-center">
                <div className="w-48 py-2">
                  <Badge kind={opened.kind} theme={opened.theme} round={opened.round} date={opened.date} isLayered className="mx-auto w-36" />
                </div>
                <SheetTitle className="font-display text-2xl leading-none font-extrabold uppercase">
                  {AWARD_LABELS[opened.kind].title}
                </SheetTitle>
                <SheetDescription className="tabular-nums">
                  Rodada {opened.round} · {formatShortDate(opened.date)} · {formatAwardResult(opened)}
                </SheetDescription>
                <span className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Insígnia {CARD_THEME_LABELS[opened.theme]} {opened.date.slice(0, 4)}
                </span>
              </SheetHeader>
              {cardBadges && <CardBadgeActions award={opened} awards={awards} cardBadges={cardBadges} />}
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

/** "Colocar na carta" / "Tirar da carta" no painel da insígnia; com a carta cheia, escolher qual sai. */
function CardBadgeActions({
  award,
  awards,
  cardBadges,
}: {
  award: Award;
  awards: readonly Award[];
  cardBadges: NonNullable<CollectionGalleryProps["cardBadges"]>;
}) {
  const { activeIds, isPending, onAdd, onRemove, onReplace } = cardBadges;
  if (activeIds.includes(award.id)) {
    return (
      <Button type="button" variant="outline" size="lg" disabled={isPending} onClick={() => onRemove(award.id)}>
        <XIcon aria-hidden />
        Tirar da carta
      </Button>
    );
  }
  if (activeIds.length < MAX_ARC_BADGES) {
    return (
      <Button type="button" size="lg" disabled={isPending} onClick={() => onAdd(award.id)}>
        <PlusIcon aria-hidden />
        Colocar na carta
      </Button>
    );
  }
  const active = activeIds.flatMap((id) => awards.filter((candidate) => candidate.id === id));
  return (
    <div className="flex flex-col gap-2">
      <p className="text-center text-sm text-muted-foreground">Sua carta já tem {MAX_ARC_BADGES}. Toque na que sai para esta entrar:</p>
      <div className="grid grid-cols-3 gap-2">
        {active.map((current) => (
          <button
            key={current.id}
            type="button"
            disabled={isPending}
            onClick={() => onReplace(current.id, award.id)}
            aria-label={`Trocar ${AWARD_LABELS[current.kind].title}, rodada ${current.round}, por esta`}
            className="flex min-h-11 flex-col items-center gap-1 rounded-lg border bg-background p-2 transition-transform active:scale-[0.96] disabled:opacity-50"
          >
            <Badge kind={current.kind} theme={current.theme} round={current.round} date={current.date} className="w-12" />
            <span className="w-full truncate text-center text-xs text-muted-foreground">{AWARD_LABELS[current.kind].title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
