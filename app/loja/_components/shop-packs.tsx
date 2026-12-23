"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CoinsIcon, GiftIcon } from "lucide-react";
import { formatCoins } from "@/components/coin-pill";
import { PackOpener } from "@/components/pack-opener";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PACK_RARITY_NAMES, PACK_RARITY_ORDER, PACK_TIER_NAMES, shopPackContentsLabel, type PackRarity, type PackTier } from "@/lib/packs";
import { cn } from "@/lib/utils";
import { ShopPackCover } from "./shop-pack-cover";
import { buyShopPack, type BoughtPack } from "../_actions/buy-shop-pack";
import type { ShopPack, ShopPacks } from "../_data-access/get-shop";

/** Descrição curta de cada faixa (o que muda é a chance das raridades). */
const TIER_TEXT: Record<PackTier, string> = {
  A: "As melhores chances de skin rara, épica e lendária.",
  B: "Boas chances de épica e lendária.",
  C: "Chance equilibrada, com bastante rara.",
  D: "O mais barato: skin comum na maioria das vezes.",
};

function Price({ item }: { item: ShopPack }) {
  return (
    <>
      {item.originalPrice !== null && <span className="text-sm line-through opacity-60">{formatCoins(item.originalPrice)}</span>}
      <span className="font-semibold">{formatCoins(item.price)}</span>
    </>
  );
}

/** Cor de cada raridade na barra de chances (as mesmas do rótulo compacto). */
const RARITY_BAR: Record<PackRarity, string> = {
  comum: "bg-slate-300",
  rara: "bg-sky-400",
  epica: "bg-violet-400",
  lendaria: "bg-amber-400",
};

/** Chances do pacote numa barra só, com as duas raridades mais altas escritas embaixo. */
function OddsBar({ odds }: { odds: ShopPack["odds"] }) {
  const present = PACK_RARITY_ORDER.filter((rarity) => (odds[rarity] ?? 0) > 0);
  const top = [...present].reverse().slice(0, 2);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex h-2 overflow-hidden rounded-full bg-muted">
        {present.map((rarity) => (
          <span key={rarity} className={RARITY_BAR[rarity]} style={{ width: `${odds[rarity]}%` }} />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {top.map((rarity) => `${PACK_RARITY_NAMES[rarity]} ${String(odds[rarity]).replace(".", ",")}%`).join(" · ")} por skin
      </p>
    </div>
  );
}

type BuyButtonProps = { item: ShopPack; balance: number; isPending: boolean; onSelect: (item: ShopPack) => void; isLarge?: boolean };

/** Preço do pacote: abre o painel de compra, ou mostra quanto falta quando o saldo não dá. */
function BuyButton({ item, balance, isPending, onSelect, isLarge = false }: BuyButtonProps) {
  const isShort = balance < item.price;
  return (
    <div className={cn("flex shrink-0 flex-col items-center gap-1", isLarge && "w-full")}>
      <Button
        type="button"
        variant={isShort ? "secondary" : "default"}
        size={isLarge ? "lg" : "sm"}
        className={cn("gap-1.5", isLarge && "h-12 w-full text-base")}
        disabled={isShort || isPending}
        onClick={() => onSelect(item)}
      >
        <CoinsIcon aria-hidden className={isLarge ? "size-5" : "size-4"} />
        <Price item={item} />
      </Button>
      {isShort && <p className="text-center text-xs text-muted-foreground">Faltam {formatCoins(item.price - balance)} CC</p>}
    </div>
  );
}

/** Pacotes do mês à venda: a Loja vende pacotes (sorteio de skin do conjunto do mês) no lugar das skins de evento. */
export function ShopPacksSection({ packs, balance }: { packs: ShopPacks; balance: number }) {
  const router = useRouter();
  const [selected, setSelected] = useState<ShopPack | null>(null);
  const [bought, setBought] = useState<BoughtPack | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleBuy(item: ShopPack) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await buyShopPack({ tier: item.tier });
        if (result.success) {
          setSelected(null);
          setBought(result.pack);
        } else {
          setError(result.message);
          router.refresh();
        }
      } catch {
        setError("Não foi possível falar com o servidor. Confira a conexão.");
      }
    });
  }

  function handleSelect(item: ShopPack) {
    setError(null);
    setSelected(item);
  }

  // Vitrine: o pacote mais caro em destaque; os outros numa lista compacta (aprovado pelo dono do app em 2026-12-03).
  const [featured, ...others] = packs.items;

  return (
    <section aria-label="Pacotes" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-wide uppercase">
          <GiftIcon aria-hidden className="size-5 text-amber-300" />
          Pacotes{packs.eventLabel ? ` · ${packs.eventLabel}` : ""}
        </h2>
        <p className="text-sm text-muted-foreground">
          Skins do conjunto do mês, sorteadas. Quanto mais caro o pacote, mais skins e melhores as chances. As skins do evento só saem em pacote.
        </p>
      </div>
      {featured && (
        <div className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-amber-300/40 bg-gradient-to-b from-amber-300/15 via-card to-card p-4">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-amber-300 px-2.5 py-1 text-xs font-bold tracking-wide text-black uppercase">
              {packs.month.endsWith("-12") ? "Destaque de Natal" : "Destaque"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <ShopPackCover tier={featured.tier} month={packs.month} priority className="w-[42%] max-w-48" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <h3 className="font-display text-3xl leading-none font-extrabold text-amber-300 uppercase">{PACK_TIER_NAMES[featured.tier]}</h3>
              <p className="text-sm font-semibold">{shopPackContentsLabel(featured.tier)}</p>
              <p className="text-sm text-muted-foreground">{TIER_TEXT[featured.tier]}</p>
              <OddsBar odds={featured.odds} />
            </div>
          </div>
          <BuyButton item={featured} balance={balance} isPending={isPending} onSelect={handleSelect} isLarge />
        </div>
      )}

      {others.length > 0 && (
        <ul aria-label="Outros pacotes" className="flex flex-col divide-y rounded-xl border bg-card">
          {others.map((item) => (
            <li key={item.tier} className="flex items-center gap-3 p-3">
              <ShopPackCover tier={item.tier} month={packs.month} className="w-12" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-display text-lg leading-tight font-bold uppercase">{PACK_TIER_NAMES[item.tier]}</span>
                <span className="text-xs font-semibold">{shopPackContentsLabel(item.tier)}</span>
                <span className="line-clamp-2 text-xs text-muted-foreground">{TIER_TEXT[item.tier]}</span>
              </div>
              <BuyButton item={item} balance={balance} isPending={isPending} onSelect={handleSelect} />
            </li>
          ))}
        </ul>
      )}

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side="bottom" className="mx-auto max-h-[92dvh] w-full max-w-md gap-0 overflow-y-auto rounded-t-2xl">
          {selected && (
            <>
              <SheetHeader className="items-center gap-1 pt-8 text-center">
                <ShopPackCover tier={selected.tier} month={packs.month} className="mb-3 w-40" />
                <SheetTitle className="font-display text-3xl font-extrabold uppercase">{PACK_TIER_NAMES[selected.tier]}</SheetTitle>
                <p className="text-sm font-semibold">{shopPackContentsLabel(selected.tier)}</p>
                <SheetDescription>{TIER_TEXT[selected.tier]}</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-3 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div className="flex flex-col gap-1 rounded-xl border px-4 py-3 text-sm">
                  <span className="text-xs tracking-wide text-muted-foreground uppercase">Chances por skin sorteada</span>
                  {PACK_RARITY_ORDER.filter((rarity) => selected.odds[rarity] !== undefined).map((rarity) => (
                    <div key={rarity} className="flex items-center justify-between">
                      <span>{PACK_RARITY_NAMES[rarity]}</span>
                      <span className="font-display text-base font-bold tabular-nums">{String(selected.odds[rarity]).replace(".", ",")}%</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm">
                  <span className="text-muted-foreground">Seu saldo</span>
                  <span className="flex items-center gap-1.5 font-display text-base font-bold tabular-nums">
                    <CoinsIcon aria-hidden className="size-4 text-amber-300" />
                    {formatCoins(balance)} → {formatCoins(balance - selected.price)}
                  </span>
                </div>
                <Button type="button" size="lg" className="h-11 gap-2 text-base" disabled={isPending} onClick={() => handleBuy(selected)}>
                  <CoinsIcon aria-hidden className="size-5" />
                  {isPending ? "Comprando…" : `Comprar e abrir · ${formatCoins(selected.price)}${selected.originalPrice !== null ? ` (era ${formatCoins(selected.originalPrice)})` : ""}`}
                </Button>
                <Button type="button" variant="ghost" size="lg" className="h-11 text-base" onClick={() => setSelected(null)}>
                  Cancelar
                </Button>
                {error && <p role="alert" className="text-center text-sm text-destructive">{error}</p>}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      {error && selected === null && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {bought && <PackOpener packs={[{ ...bought }]} onClose={() => setBought(null)} />}
    </section>
  );
}
