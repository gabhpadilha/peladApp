import type { ReactNode } from "react";
import { isTrimmedCard, type CanchaCardAward } from "@/components/cancha-card";
import { cn } from "@/lib/utils";
import type { CardSkinKey } from "@/types/card-skin";
import type { Player } from "@/types/player";

/**
 * Padrão das galerias de cartas (Eu → Minhas skins, Loja e Coleção de prêmios), aprovado pelo dono do app em 2026-12-01:
 * 3 cartas por linha no celular, todas do mesmo tamanho, o nome pequeno em cima e alinhado à borda da carta, nada por cima
 * do design e nenhum botão embaixo. Tocar na carta abre o painel com os detalhes e as ações.
 */

/** A grade: 3 por linha no celular, 4 no tablet e 6 no computador. */
export function CardGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <ul className={cn("grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-6", className)}>{children}</ul>;
}

/**
 * A carta no mesmo tamanho de todas ("nenhuma deve ser maior ou menor que a outra"): as cartas de moldura ocupam os 84% do
 * meio da caixa (`isTrimmedCard`); a carta sem moldura ganha a mesma sobra de 8%.
 */
/**
 * Skins de moldura cuja arte passa um pouco dos 84% (medido em 2026-12-05 com todas as skins lado a lado, pedido do dono:
 * "a do Beto parece maior que as outras"): a sobra, em % de cada lado, que devolve o corpo da carta ao tamanho das outras.
 */
const TRIM_FIX: Partial<Record<CardSkinKey, string>> = { lenda: "2%", icone: "1.5%" };

export function UniformCard({ player, award, children }: { player: Player; award?: CanchaCardAward; children: ReactNode }) {
  const fix = !award && player.cardSkin ? TRIM_FIX[player.cardSkin] : undefined;
  return (
    <span className="block" style={isTrimmedCard(player, award) ? (fix ? { padding: fix } : undefined) : { padding: "8%" }}>
      {children}
    </span>
  );
}

type CardGridTileProps = {
  /** Nome em cima da carta (pequeno: o que importa é o design). */
  name: string;
  /** Ao lado do nome, à direita: bolinhas de estado, preço, rodada… Sempre pequeno. */
  aside?: ReactNode;
  /** Nome completo para o leitor de tela (ex.: "Destino, em uso"). */
  label?: string;
  /** Carta escolhida (ex.: a carta em uso): nome em lima e um traço curto embaixo da carta, sem mexer no desenho dela. */
  isSelected?: boolean;
  onSelect: () => void;
  children: ReactNode;
};

export function CardGridTile({ name, aside, label, isSelected = false, onSelect, children }: CardGridTileProps) {
  return (
    <li>
      <button
        type="button"
        aria-label={label}
        onClick={onSelect}
        className="flex w-full flex-col gap-1 text-left transition-transform active:scale-[0.97]"
      >
        {/* Alinhado às bordas do miolo da carta (a sobra de 8% da caixa). */}
        <span className="flex h-4 min-w-0 items-center gap-1 px-[8%]">
          <span className={cn("min-w-0 truncate text-xs leading-none font-medium", isSelected ? "text-primary" : "text-muted-foreground")}>
            {name}
          </span>
          {aside}
        </span>
        {children}
        {isSelected && <span aria-hidden className="mx-auto h-1 w-6 rounded-full bg-primary" />}
      </button>
    </li>
  );
}

/** Bolinha de estado (6 px) ao lado do nome; o significado vai numa legenda na tela e no `label`. */
export function StatusDot({ label, className }: { label: string; className: string }) {
  return <span role="img" aria-label={label} className={cn("size-1.5 shrink-0 rounded-full", className)} />;
}
