"use client";

import { useState, useTransition } from "react";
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

/** "Minhas skins": escolher qual carta usar e anunciar (ou cancelar o anúncio) no Mercado. */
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
      {/* Só o título e a contagem (2026-12-01, pedido do dono do app: "mais enxuto"): saíram a frase de apoio e o "Ver a Loja",
          que já está na barra de baixo. */}
      <h2 id="my-cards-title" className="font-display text-xl font-bold tracking-wide uppercase">
        Minhas skins <span className="text-muted-foreground tabular-nums">{cards.length}</span>
      </h2>
      {/* Skin x insígnia (2026-12-04): a skin veste a sua carta; os prêmios ficam na Coleção. */}
      <p className="-mt-2 text-sm text-muted-foreground">A skin veste a sua carta em todo o app. As insígnias de prêmio ficam na Coleção.</p>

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
