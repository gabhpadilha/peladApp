"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { CheckIcon, ClockIcon, SearchIcon, TagIcon, XIcon } from "lucide-react";
import type { MyCardMarket } from "@/app/eu/_data-access/get-me";
import type { ShopItem } from "@/app/loja/_data-access/get-shop";
import { isTrimmedCard } from "@/components/cancha-card";
import { CardViewer } from "@/components/card-viewer";
import { PlayerCard } from "@/components/player-card";
import { RarityLabel } from "@/components/rarity-label";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { getSkinRarity, PACK_RARITY_ORDER, type PackRarity } from "@/lib/packs";
import { SHOP_EVENTS } from "@/lib/shop-events";
import { cn } from "@/lib/utils";
import { CARD_SKINS } from "@/types/card-skin";
import type { Player } from "@/types/player";

/**
 * Carteira de "Minhas cartas" (Eu), refeita em 2026-12-01 a pedido do dono do app ("uma carteira com muitas skins se torna quase
 * inviável de procurar algo"): todas as cartas na mesma grade, sem botões embaixo (cada cartão tem o mesmo tamanho), separadas por
 * raridade, com busca pelo nome e filtros. O estado aparece como selo na própria carta (em uso, à venda, repetida) e as ações
 * (Usar, Vender, Cancelar anúncio) ficam no painel que abre ao tocar na carta.
 */

type Group = PackRarity | "loja";
type Filter = "todas" | Group | "venda" | "repetidas";

const GROUP_ORDER: readonly Group[] = ["lendaria", "epica", "rara", "comum", "loja"];
const GROUP_TITLES: Record<Group, string> = { lendaria: "Lendárias", epica: "Épicas", rara: "Raras", comum: "Comuns", loja: "Outras" };
/** Cor da raridade no título do grupo e no filete embaixo do nome (a mesma da `RarityLabel` compacta). */
const GROUP_TEXT: Record<Group, string> = {
  lendaria: "text-amber-400",
  epica: "text-violet-400",
  rara: "text-sky-400",
  comum: "text-slate-300",
  loja: "text-muted-foreground",
};
const GROUP_BAR: Record<Group, string> = {
  lendaria: "bg-amber-400",
  epica: "bg-violet-400",
  rara: "bg-sky-400",
  comum: "bg-slate-400",
  loja: "bg-muted-foreground/50",
};

function groupOf(item: ShopItem): Group {
  return getSkinRarity(item.skin) ?? "loja";
}

function eventLabel(skin: string | null): string | null {
  const card = CARD_SKINS.find((candidate) => candidate.key === skin);
  const event = card && "event" in card ? card.event : undefined;
  if (!event) return null;
  const label = SHOP_EVENTS.find((shopEvent) => shopEvent.key === event.theme)?.label;
  return label ? `Evento ${label} ${event.year}` : null;
}

/** Tira acentos e caixa para a busca achar "ima" em "Ímã". */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * A carta no mesmo tamanho de todas (pedido do dono do app em 2026-12-01: "nenhuma deve ser maior ou menor que a outra"): as cartas de
 * moldura ocupam os 84% do meio da caixa (`isTrimmedCard`); a carta sem moldura (a base, Bronze, Prata ou Ouro) ganha a mesma sobra.
 */
function WalletCard({ player }: { player: Player }) {
  return (
    <span className="block" style={isTrimmedCard(player) ? undefined : { padding: "8%" }}>
      <PlayerCard player={player} size="fill" />
    </span>
  );
}

/** Selo de estado da carta na grade (em uso, cópias, à venda): bolinha de 20 px, só a cor e o ícone mudam. */
function Seal({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn("flex size-5 shrink-0 items-center justify-center rounded-full text-xs leading-none font-bold tabular-nums shadow-md ring-2 ring-black/70", className)}
    >
      {children}
    </span>
  );
}

export type CardWalletProps = {
  me: Player;
  cards: ShopItem[];
  market: Record<string, MyCardMarket>;
  isPending: boolean;
  onEquip: (item: ShopItem) => void;
  onSell: (item: ShopItem) => void;
  onCancel: (listingId: string) => void;
};

export function CardWallet({ me, cards, market, isPending, onEquip, onSell, onCancel }: CardWalletProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("todas");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  const keyOf = (item: ShopItem) => item.skin ?? "padrao";
  const isSpare = (item: ShopItem) => (item.spareCopies ?? 0) > 0;

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { todas: cards.length, lendaria: 0, epica: 0, rara: 0, comum: 0, loja: 0, venda: 0, repetidas: 0 };
    for (const item of cards) {
      result[groupOf(item)] += 1;
      if (item.skin && market[item.skin]?.listing) result.venda += 1;
      if ((item.spareCopies ?? 0) > 0) result.repetidas += 1;
    }
    return result;
  }, [cards, market]);

  const groups = useMemo(() => {
    const term = normalize(deferredQuery.trim());
    const visible = cards.filter((item) => {
      if (term && !normalize(item.name).includes(term)) return false;
      if (filter === "todas") return true;
      if (filter === "venda") return Boolean(item.skin && market[item.skin]?.listing);
      if (filter === "repetidas") return (item.spareCopies ?? 0) > 0;
      return groupOf(item) === filter;
    });
    const byGroup = new Map<Group, ShopItem[]>();
    for (const item of visible) {
      const group = groupOf(item);
      byGroup.set(group, [...(byGroup.get(group) ?? []), item]);
    }
    return GROUP_ORDER.flatMap((group) => {
      const items = byGroup.get(group);
      if (!items) return [];
      // A carta base fica no fim da Loja; o resto em ordem alfabética, para achar pelo nome.
      items.sort((a, b) => (a.skin === null ? 1 : b.skin === null ? -1 : a.name.localeCompare(b.name, "pt-BR")));
      return [{ group, items }];
    });
  }, [cards, market, deferredQuery, filter]);

  const equipped = cards.find((item) => item.state === "equipped") ?? null;
  const opened = cards.find((item) => keyOf(item) === openKey) ?? null;
  const total = groups.reduce((sum, { items }) => sum + items.length, 0);

  function renderChip(value: Filter, label: ReactNode, srLabel?: string) {
    const isActive = filter === value;
    const isEmpty = value !== "todas" && counts[value] === 0;
    return (
      <button
        key={value}
        type="button"
        aria-pressed={isActive}
        aria-label={srLabel ? `${srLabel}: ${counts[value]}` : undefined}
        disabled={isEmpty}
        onClick={() => setFilter(isActive && value !== "todas" ? "todas" : value)}
        className={cn(
          "flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-full border px-2 text-sm font-semibold whitespace-nowrap transition-colors disabled:opacity-40",
          isActive ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground",
        )}
      >
        {label}
        <span className={cn("tabular-nums", isActive ? "text-primary-foreground/70" : "text-muted-foreground")}>{counts[value]}</span>
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {equipped && (
        <button
          type="button"
          onClick={() => setOpenKey(keyOf(equipped))}
          className="flex items-center gap-3 rounded-xl border border-primary/50 bg-primary/5 p-3 text-left transition-transform active:scale-[0.98]"
        >
          <div className="w-14 shrink-0">
            <WalletCard player={{ ...me, cardSkin: equipped.skin }} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex items-center gap-1 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
              <CheckIcon aria-hidden className="size-3.5" />
              Em uso
            </span>
            <span className="truncate font-display text-xl leading-none font-bold uppercase">{equipped.name}</span>
            {getSkinRarity(equipped.skin) ? (
              <RarityLabel rarity={getSkinRarity(equipped.skin) as PackRarity} compact />
            ) : (
              <span className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Carta da Loja</span>
            )}
          </div>
          <span className="shrink-0 text-sm font-medium text-muted-foreground">Trocar</span>
        </button>
      )}

      <div className="flex flex-col gap-2">
        <label className="relative">
          <span className="sr-only">Buscar carta pelo nome</span>
          <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Buscar entre ${cards.length} cartas`}
            className="h-11 w-full rounded-lg border bg-card pr-10 pl-9 text-base outline-none placeholder:text-muted-foreground focus-visible:border-primary [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Limpar a busca"
              onClick={() => setQuery("")}
              className="absolute top-0 right-0 flex size-11 items-center justify-center text-muted-foreground"
            >
              <XIcon aria-hidden className="size-4" />
            </button>
          )}
        </label>
        {/* Filtros em duas linhas fixas, sem rolar para o lado (pedido do dono do app em 2026-12-01): na de cima, Todas e as raridades
            (o cristal da raridade e a contagem; o nome vai no leitor de tela); na de baixo, Outras (sem raridade), À venda e Repetidas. Filtro sem carta fica apagado. */}
        <div className="grid grid-cols-[1.4fr_repeat(4,1fr)] gap-2">
          {renderChip("todas", <span>Todas</span>)}
          {[...PACK_RARITY_ORDER].reverse().map((rarity) =>
            renderChip(
              rarity,
              // eslint-disable-next-line @next/next/no-img-element -- ícone estático (public/rarity), sem o otimizador do Next
              <img src={`/rarity/${rarity}.webp`} alt="" aria-hidden className="h-5 w-auto" />,
              GROUP_TITLES[rarity],
            ),
          )}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {renderChip("loja", <span>Outras</span>)}
          {renderChip("venda", <span>À venda</span>)}
          {renderChip("repetidas", <span>Repetidas</span>)}
        </div>
      </div>

      {total === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          Nenhuma carta com esse nome.
        </p>
      ) : (
        groups.map(({ group, items }) => (
          <section key={group} aria-labelledby={`grupo-${group}`} className="flex flex-col gap-2">
            <h3 id={`grupo-${group}`} className="flex items-baseline gap-2">
              <span className={cn("font-display text-lg font-bold tracking-wide uppercase", GROUP_TEXT[group])}>
                {GROUP_TITLES[group]}
              </span>
              <span className="text-sm text-muted-foreground tabular-nums">{items.length}</span>
            </h3>
            <ul className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">
              {items.map((item) => {
                const listing = item.skin ? market[item.skin]?.listing : null;
                return (
                  <li key={keyOf(item)}>
                    <button
                      type="button"
                      onClick={() => setOpenKey(keyOf(item))}
                      className="flex w-full flex-col gap-2 text-left transition-transform active:scale-[0.97]"
                    >
                      <span className="relative block">
                        <WalletCard player={{ ...me, cardSkin: item.skin }} />
                        {/* Selos dentro da carta, no canto de cima à esquerda, sobre o nome do jogador (pedido do dono do app em 2026-12-01: "padrão, simples e minimalista",
                            sem atravessar a carta): bolinhas do mesmo tamanho, só com ícone, no mesmo lugar em toda carta.
                            O nome ali é o seu em todas as suas cartas, então o selo não esconde nada; o detalhe fica no painel da carta. */}
                        {(item.state === "equipped" || isSpare(item) || listing) && (
                          <span className="absolute top-[calc(8%+4px)] left-[calc(8%+4px)] z-30 flex gap-1">
                            {item.state === "equipped" && (
                              <Seal label="Em uso" className="bg-primary text-primary-foreground">
                                <CheckIcon aria-hidden className="size-3" strokeWidth={3} />
                              </Seal>
                            )}
                            {isSpare(item) && (
                              <Seal label={`${(item.spareCopies ?? 0) + 1} cópias`} className="bg-foreground text-background">
                                {(item.spareCopies ?? 0) + 1}
                              </Seal>
                            )}
                            {listing && (
                              <Seal label={`À venda por ${listing.price}`} className="bg-amber-400 text-amber-950">
                                <TagIcon aria-hidden className="size-3" strokeWidth={2.5} />
                              </Seal>
                            )}
                          </span>
                        )}
                      </span>
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span aria-hidden className={cn("h-3 w-1 shrink-0 rounded-full", GROUP_BAR[group])} />
                        <span className="truncate text-sm leading-tight font-semibold">{item.name}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}

      <Sheet open={opened !== null} onOpenChange={(isOpen) => !isOpen && setOpenKey(null)}>
        <SheetContent side="bottom" className="mx-auto max-h-[92dvh] w-full max-w-md gap-0 overflow-y-auto rounded-t-2xl">
          {opened && (
            <CardDetails
              me={me}
              item={opened}
              info={opened.skin ? market[opened.skin] : undefined}
              isPending={isPending}
              onEquip={() => {
                onEquip(opened);
                setOpenKey(null);
              }}
              onSell={() => {
                setOpenKey(null);
                onSell(opened);
              }}
              onCancel={(listingId) => {
                onCancel(listingId);
                setOpenKey(null);
              }}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

type CardDetailsProps = {
  me: Player;
  item: ShopItem;
  info: MyCardMarket | undefined;
  isPending: boolean;
  onEquip: () => void;
  onSell: () => void;
  onCancel: (listingId: string) => void;
};

/** O painel da carta: grande, com raridade, evento, cópias e as ações que valem para ela (sempre na mesma ordem). */
function CardDetails({ me, item, info, isPending, onEquip, onSell, onCancel }: CardDetailsProps) {
  const rarity = getSkinRarity(item.skin);
  const event = eventLabel(item.skin);
  const spare = item.spareCopies ?? 0;
  const isEquipped = item.state === "equipped";
  const listing = info?.listing ?? null;
  const canSell = Boolean(info?.range) && !listing && (!isEquipped || spare > 0);
  const player = { ...me, cardSkin: item.skin };

  let sellNote: string | null = null;
  if (!item.skin) sellNote = null;
  else if (!info?.range) sellNote = "Esta carta não pode ser vendida no Mercado.";
  else if (isEquipped && spare === 0 && !listing) sellNote = "Para vender esta carta, use outra antes.";

  return (
    <div className="flex flex-col gap-4 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <SheetHeader className="items-center gap-1.5 p-0 text-center">
        <div className="w-44 py-2">
          <CardViewer player={player}>
            <WalletCard player={player} />
          </CardViewer>
        </div>
        <SheetTitle className="font-display text-2xl leading-none font-extrabold uppercase">{item.name}</SheetTitle>
        <SheetDescription asChild>
          <div className="flex flex-col items-center gap-1">
            {rarity ? (
              <RarityLabel rarity={rarity} compact />
            ) : (
              <span className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                {item.skin ? "Carta da Loja" : "Carta base"}
              </span>
            )}
            {(event || spare > 0) && (
              <span className="text-sm text-muted-foreground">
                {[event, spare > 0 ? `${spare + 1} cópias` : null].filter(Boolean).join(" · ")}
              </span>
            )}
          </div>
        </SheetDescription>
      </SheetHeader>

      {listing && (
        <div className="flex flex-col items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-400/10 p-3 text-center">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-amber-300 tabular-nums">
            <TagIcon aria-hidden className="size-4" />
            No Mercado por {listing.price} CC
          </span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ClockIcon aria-hidden className="size-3.5" />
            {listing.remainingLabel}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {isEquipped ? (
          <span className="flex h-11 items-center justify-center gap-1.5 rounded-md bg-primary/15 text-sm font-semibold text-primary">
            <CheckIcon aria-hidden className="size-4" />
            Você está usando esta carta
          </span>
        ) : listing ? null : (
          <Button type="button" disabled={isPending} onClick={onEquip}>
            Usar esta carta
          </Button>
        )}
        {canSell && (
          <Button type="button" variant="outline" disabled={isPending} onClick={onSell}>
            <TagIcon aria-hidden className="size-4" />
            {spare > 0 ? "Vender uma cópia" : "Vender no Mercado"}
          </Button>
        )}
        {listing && (
          <Button type="button" variant="outline" disabled={isPending} onClick={() => onCancel(listing.id)}>
            Cancelar o anúncio
          </Button>
        )}
        {sellNote && <p className="text-center text-xs text-muted-foreground">{sellNote}</p>}
      </div>
    </div>
  );
}
