"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { StoreIcon, WalletCardsIcon } from "lucide-react";
import { cancelListing } from "@/app/_actions/market";
import type { MyCardMarket } from "@/app/eu/_data-access/get-me";
import { equipCardSkin } from "@/app/loja/_actions/equip-card-skin";
import type { ShopItem } from "@/app/loja/_data-access/get-shop";
import { cn } from "@/lib/utils";
import type { Player } from "@/types/player";
import { SellSheet } from "@/components/sell-sheet";
import { CardWallet } from "./card-wallet";

type MyCardsProps = {
  me: Player;
  /** Padrão + compradas (`getMyCards`). */
  cards: ShopItem[];
  /** Mercado de cada skin em posse (anúncio ativo e faixa de preço). */
  market: Record<string, MyCardMarket>;
};

/** "Minhas cartas": escolher qual carta usar e anunciar (ou cancelar o anúncio) no Mercado. */
export function MyCards({ me, cards, market }: MyCardsProps) {
  const [message, setMessage] = useState<{ kind: "error" | "saved"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const [selling, setSelling] = useState<ShopItem | null>(null);
  const sellingMarket = selling?.skin ? market[selling.skin] : undefined;

  function handleCancel(listingId: string) {
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await cancelListing({ listingId });
        setMessage({ kind: result.success ? "saved" : "error", text: result.message });
      } catch (error) {
        console.error("Falha ao cancelar o anúncio", error);
        setMessage({ kind: "error", text: "Não foi possível falar com o servidor. Confira a conexão." });
      }
    });
  }

  function handleEquip(item: ShopItem) {
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await equipCardSkin(item.skin);
        setMessage({ kind: result.success ? "saved" : "error", text: result.message });
      } catch (error) {
        console.error("Falha ao trocar de carta", error);
        setMessage({ kind: "error", text: "Não foi possível falar com o servidor. Confira a conexão." });
      }
    });
  }

  return (
    <section id="minhas-cartas" aria-labelledby="my-cards-title" className="flex scroll-mt-20 flex-col gap-3">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="my-cards-title" className="flex items-center gap-2 font-display text-xl font-bold tracking-wide uppercase">
            <WalletCardsIcon aria-hidden className="size-5 text-primary" />
            Minhas cartas · {cards.length}
          </h2>
          <p className="text-sm text-muted-foreground">Toque numa carta para usar ou vender no Mercado.</p>
        </div>
        <Link
          href="/loja"
          className="flex h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-sm font-medium text-primary hover:bg-muted"
        >
          <StoreIcon aria-hidden className="size-4" />
          Ver a Loja
        </Link>
      </div>

      {message && (
        <p role="status" className={cn("text-sm", message.kind === "saved" ? "text-success" : "text-destructive")}>
          {message.text}
        </p>
      )}

      <CardWallet
        me={me}
        cards={cards}
        market={market}
        isPending={isPending}
        onEquip={handleEquip}
        onSell={(item) => {
          setMessage(null);
          setSelling(item);
        }}
        onCancel={handleCancel}
      />

      <SellSheet
        skin={selling?.skin ?? null}
        name={selling?.name ?? ""}
        range={sellingMarket?.range ?? null}
        suggestedPrice={sellingMarket?.suggestedPrice ?? null}
        onClose={() => setSelling(null)}
        onDone={(text) => {
          setSelling(null);
          setMessage({ kind: "saved", text });
        }}
      />
    </section>
  );
}
