"use client";

import { ShowcaseCard } from "@/components/showcase-card";
import { useState, useTransition, type ReactNode } from "react";
import { CloudLightningIcon, CoinsIcon, CrownIcon, GhostIcon, LockIcon, SparklesIcon, type LucideIcon } from "lucide-react";
import { CardGrid, CardGridTile, UniformCard } from "@/components/card-grid";
import { CardViewer } from "@/components/card-viewer";
import type { ShopEventKey } from "@/lib/shop-events";
import { SAMPLE_PLAYER } from "@/lib/sample-player";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Player } from "@/types/player";
import { buyCardSkin, type ShopActionResult } from "../_actions/buy-card-skin";
import type { ShopSale } from "@/lib/shop-sale";
import type { ShopItem, ShopSection } from "../_data-access/get-shop";
import { formatShortDate } from "@/lib/format-date";
import { formatCoins } from "@/components/coin-pill";

type ShopContentProps = {
  sections: ShopSection[];
  balance: number;
  /** Promoção valendo hoje (faixa no topo e preços riscados). */
  sale: ShopSale | null;
  /** Vitrine que vem logo depois da faixa da promoção e antes das cartas (os pacotes). */
  children?: ReactNode;
};

/** Ícone da vitrine de evento, pelo evento da Loja (evento novo: entre aqui). */
const EVENT_ICONS: Record<ShopEventKey, LucideIcon> = {
  halloween: GhostIcon,
  temporal: CloudLightningIcon,
  destino: CrownIcon,
};

/** Faixa da promoção (ex.: Black Friday), no topo da Loja. */
function SaleBanner({ sale }: { sale: ShopSale }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-black px-4 py-3 ring-1 ring-amber-300/40">
      <div className="min-w-0">
        <p className="font-display text-2xl leading-none font-extrabold tracking-wide text-white uppercase">{sale.label}</p>
        <p className="text-xs text-amber-200/80">Só até {formatShortDate(sale.end)} · em pacotes e personalizações</p>
      </div>
      <span className="shrink-0 rounded-md bg-amber-300 px-2.5 py-1 font-display text-2xl font-extrabold text-black">
        -{sale.percent}%
      </span>
    </div>
  );
}

function formatDaysLeft(daysLeft: number): string {
  if (daysLeft === 0) return "último dia";
  return daysLeft === 1 ? "falta 1 dia" : `faltam ${daysLeft} dias`;
}

/** Título de cada vitrine, com ícone e uma linha de apoio. */
function SectionHeader({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-wide uppercase">
        <Icon aria-hidden className="size-5 text-primary" />
        {title}
      </h2>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

/**
 * A carta de exemplo com a personalização do item: o que está à venda ainda não é
 * do jogador, então a vitrine não usa o rosto nem os dados dele (`SAMPLE_PLAYER`).
 */
function withSkin(item: ShopItem): Player {
  return { ...SAMPLE_PLAYER, cardSkin: item.skin };
}

/** Grade de cartas da Loja; tocar numa à venda abre a confirmação de compra. */
export function ShopContent({ sections, balance, sale, children }: ShopContentProps) {
  const [selected, setSelected] = useState<ShopItem | null>(null);
  const [message, setMessage] = useState<{ kind: "error" | "saved"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<ShopActionResult>) {
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await action();
        setMessage({ kind: result.success ? "saved" : "error", text: result.message });
        if (result.success) setSelected(null);
      } catch (error) {
        console.error("Falha na Loja", error);
        setMessage({ kind: "error", text: "Não foi possível falar com o servidor. Confira a conexão." });
      }
    });
  }

  function renderGrid(items: ShopItem[]) {
    // Mesmo padrão de Eu → Minhas cartas (2026-12-01): nome pequeno em cima, o preço ao lado e a compra no painel da carta.
    // Só o que o jogador ainda não tem aparece aqui; as dele ficam em Eu → Minhas cartas.
    return (
      <CardGrid>
        {items.map((item) => {
          const isLocked = item.state === "locked";
          const isShort = !isLocked && balance < item.price;
          return (
            <CardGridTile
              key={item.skin ?? "padrao"}
              name={item.name}
              onSelect={() => {
                setMessage(null);
                setSelected(item);
              }}
              aside={
                isLocked ? (
                  <span className="ml-auto flex shrink-0 items-center gap-0.5 text-xs leading-none text-muted-foreground tabular-nums">
                    <LockIcon aria-hidden className="size-3" />
                    <span className="sr-only">Libera no nível </span>
                    {item.level}
                  </span>
                ) : (
                  <span
                    className={cn(
                      "ml-auto flex shrink-0 items-center gap-0.5 text-xs leading-none font-semibold tabular-nums",
                      isShort ? "text-muted-foreground" : "text-amber-300",
                    )}
                  >
                    {item.price > 0 && <CoinsIcon aria-hidden className="size-3" />}
                    {item.price === 0 ? "Grátis" : formatCoins(item.price)}
                    {item.price > 0 && <span className="sr-only"> CanchaCoins</span>}
                  </span>
                )
              }
            >
              <UniformCard player={withSkin(item)}>
                <ShowcaseCard skin={item.skin} />
              </UniformCard>
            </CardGridTile>
          );
        })}
      </CardGrid>
    );
  }

  return (
    <>
      {message && (
        <p role="status" className={cn("text-sm", message.kind === "saved" ? "text-success" : "text-destructive")}>
          {message.text}
        </p>
      )}

      {sale && <SaleBanner sale={sale} />}

      {children}

      {sections.map((section) => (
        <section key={section.key} aria-label={section.title} className="flex flex-col gap-3">
          <SectionHeader
            icon={section.event?.key ? EVENT_ICONS[section.event.key] : SparklesIcon}
            title={section.title}
            text={
              section.event?.endDate && section.event.daysLeft !== null
                ? `Só até ${formatShortDate(section.event.endDate)} · ${formatDaysLeft(section.event.daysLeft)}. Depois saem da Loja; quem comprou continua usando.`
                : "Novas cartas liberam conforme você sobe de nível."
            }
          />
          {renderGrid(section.items)}
        </section>
      ))}

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side="bottom" className="mx-auto max-h-[92dvh] w-full max-w-md gap-0 overflow-y-auto rounded-t-2xl">
          {selected?.skin && (
            <>
              <SheetHeader className="items-center gap-1 pt-8 text-center">
                <div className="mb-4 w-44">
                  <CardViewer player={withSkin(selected)} showcase>
                    <UniformCard player={withSkin(selected)}>
                      <ShowcaseCard skin={selected.skin} />
                    </UniformCard>
                  </CardViewer>
                </div>
                <SheetTitle className="font-display text-3xl font-extrabold uppercase">{selected.name}</SheetTitle>
                <SheetDescription>
                  {selected.state === "locked"
                    ? `Libera no nível ${selected.level}`
                    : `${selected.price === 0 ? "Prêmio de primeiro login" : `Liberada no nível ${selected.level}`} · sua para sempre`}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-3 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {selected.price > 0 && selected.state !== "locked" && (
                  <div className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm">
                    <span className="text-muted-foreground">Seu saldo</span>
                    <span className="flex items-center gap-1.5 font-display text-base font-bold tabular-nums">
                      <CoinsIcon aria-hidden className="size-4 text-amber-300" />
                      {formatCoins(balance)} → {formatCoins(balance - selected.price)}
                    </span>
                  </div>
                )}
                {selected.state === "locked" ? (
                  <p className="text-center text-sm text-muted-foreground">
                    Suba até o nível {selected.level} para comprar por {formatCoins(selected.price)} CanchaCoins.
                  </p>
                ) : balance < selected.price ? (
                  <p className="text-center text-sm text-muted-foreground">
                    Faltam {formatCoins(selected.price - balance)} CanchaCoins. Jogue, avalie e ganhe prêmios para juntar.
                  </p>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    className="h-11 gap-2 text-base"
                    disabled={isPending}
                    onClick={() => {
                      const skin = selected.skin;
                      if (skin) run(() => buyCardSkin({ skin, equip: true }));
                    }}
                  >
                    <CoinsIcon aria-hidden className="size-5" />
                    {isPending
                      ? "Comprando…"
                      : selected.price === 0
                      ? "Pegar de graça e usar"
                      : `Comprar e usar · ${formatCoins(selected.price)}${selected.originalPrice !== null ? ` (era ${formatCoins(selected.originalPrice)})` : ""}`}
                  </Button>
                )}
                <Button type="button" variant="ghost" size="lg" className="h-11 text-base" onClick={() => setSelected(null)}>
                  Cancelar
                </Button>
                {message?.kind === "error" && (
                  <p role="alert" className="text-center text-sm text-destructive">
                    {message.text}
                  </p>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
