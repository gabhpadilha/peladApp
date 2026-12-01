import { ShowcaseCard } from "@/components/showcase-card";
import type { ReactNode } from "react";
import { CardViewer } from "@/components/card-viewer";
import { PlayerCard } from "@/components/player-card";
import { RarityLabel } from "@/components/rarity-label";
import { getSkinRarity } from "@/lib/packs";
import { cn } from "@/lib/utils";
import type { Player } from "@/types/player";

type CardSkinTileProps = {
  /** A carta do próprio jogador já com o visual do item. */
  player: Player;
  name: string;
  isEquipped?: boolean;
  /** Carta de vitrine (jogador de exemplo, na Loja): o visualizador mostra só o design. */
  showcase?: boolean;
  /** Botão ou selo embaixo do nome ("Em uso", "Usar", preço…). */
  children: ReactNode;
};

/**
 * Uma carta da Loja ou de "Minhas cartas" (página Eu): carta, nome com a raridade e a ação.
 * Revisto em 2026-12-01 (pedido do dono do app: "padrão, com espaçamentos iguais"): o cartão ocupa 3 linhas da grade da lista
 * (`row-span-3` + `subgrid`), então carta, nome e ações ficam na mesma altura em todos os cartões da fileira, e o respiro é igual
 * nos quatro lados. A lista precisa ser uma grade (`grid`) para o `subgrid` funcionar.
 */
export function CardSkinTile({ player, name, isEquipped = false, showcase = false, children }: CardSkinTileProps) {
  // Raridade escrita embaixo do nome (só na Loja e em Eu → Minhas cartas; em outras telas a representação ainda será definida).
  const rarity = getSkinRarity(player.cardSkin);
  return (
    <li
      className={cn(
        "row-span-3 grid grid-rows-subgrid gap-3 rounded-xl border bg-card p-3",
        isEquipped && "border-primary/60 bg-primary/5",
      )}
    >
      {/* A carta sempre aparece inteira e abre o visualizador, mesmo sem nível ou moedas para comprar (pedido do dono do app em 2026-11-09):
          o que fica cinza é só o botão de compra. */}
      <div className="mx-auto w-[82%] self-center pt-1">
        <CardViewer player={player} showcase={showcase}>
          {showcase ? <ShowcaseCard skin={player.cardSkin ?? null} /> : <PlayerCard player={player} size="fill" />}
        </CardViewer>
      </div>
      <div className="flex min-w-0 flex-col items-center gap-1.5 text-center">
        <p className="w-full truncate font-display text-lg leading-none font-bold uppercase">{name}</p>
        {rarity ? (
          <RarityLabel rarity={rarity} compact />
        ) : (
          <span className="text-xs leading-4 font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            {player.cardSkin ? "\u00a0" : "Carta base"}
          </span>
        )}
      </div>
      <div className="flex w-full flex-col justify-end gap-2">{children}</div>
    </li>
  );
}
