import { useId } from "react";
import { CanchaCard } from "@/components/cancha-card";
import { PHOTO_SHADOW_GRADIENT_ID } from "@/lib/card-svg-ids";
import { cn } from "@/lib/utils";
import type { CardThemeKey } from "@/lib/card-themes";
import { type AwardKind } from "@/types/award";
import { type Player } from "@/types/player";

/**
 * Definições SVG compartilhadas pelas cartas, renderizadas uma única vez no layout raiz: o degradê da
 * sombra atrás da foto. (O recorte e as pontas do Time do Mês eram da carta antiga estilo FUT, que saiu
 * em 2026-12-07.)
 */
export function PlayerCardDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      {/* Sombra atrás da foto da carta nova (`PhotoShadow` em cancha-card.tsx). */}
      <radialGradient id={PHOTO_SHADOW_GRADIENT_ID}>
        <stop offset="0" stopColor="#000" stopOpacity={0.85} />
        <stop offset="0.6" stopColor="#000" stopOpacity={0.45} />
        <stop offset="1" stopColor="#000" stopOpacity={0} />
      </radialGradient>
    </svg>
  );
}

type CardSize = "sm" | "md" | "lg" | "xl" | "fill";

/** Largura renderizada de cada tamanho, para o `sizes` da foto. */
const PHOTO_SIZES: Record<CardSize, string> = {
  sm: "112px",
  md: "160px",
  lg: "224px",
  xl: "288px",
  fill: "(min-width: 1024px) 160px, 33vw",
};

export type PlayerCardAward = {
  kind: AwardKind;
  theme: CardThemeKey;
  /** Sem rodada = prévia (ex.: apresentação do evento do mês). */
  round?: number;
};

type PlayerCardProps = {
  player: Player;
  size?: CardSize;
  /** Prêmio antigo (antes das insígnias): visual do prêmio e do tema; os números vêm de `player` (já congelados). */
  award?: PlayerCardAward;
  className?: string;
};

/** Largura de cada tamanho na carta nova (a altura sai da proporção 5:7 dela). */
const CANCHA_WIDTHS: Record<CardSize, string> = { sm: "w-28", md: "w-40", lg: "w-56", xl: "w-72", fill: "w-full" };

/**
 * Carta do jogador: todas (base, skins e prêmios antigos) usam a carta com identidade
 * própria (`CanchaCard`). O desenho anterior, estilo FUT, saiu em 2026-12-07
 * (`setor-cartas/legado-fut.md`).
 */
export function PlayerCard({ player, size = "md", award, className }: PlayerCardProps) {
  return <CanchaCard player={player} award={award} photoSizes={PHOTO_SIZES[size]} className={cn(CANCHA_WIDTHS[size], className)} />;
}

/**
 * Nível do jogador no cabeçalho ("Carta com XP", aprovada pelo dono do app em
 * 2026-10-24, no estilo da marca): o contorno da carta em lima, que enche de
 * lima conforme o XP do nível atual, com o número no meio. Igual para todos,
 * qualquer que seja a carta em uso.
 */
export function LevelBadge({ player, className }: { player: Player; className?: string }) {
  const level = player.level ?? 0;
  const progress = Math.min(Math.max(player.levelProgress ?? 0, 0), 1);
  // O id do React traz caracteres que quebram o `url(#...)`.
  const clipId = `level-badge-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <span
      title={`Nível ${level} · ${Math.round(progress * 100)}% para o próximo`}
      className={cn("relative inline-flex h-8 w-[22px] shrink-0 items-center justify-center text-primary", className)}
    >
      <svg viewBox="-4 -4 108 156" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <clipPath id={clipId}>
            <path d={SHIELD_PATH} />
          </clipPath>
        </defs>
        <rect
          y={148 * (1 - progress)}
          width="100"
          height="148"
          fill="currentColor"
          opacity="0.35"
          clipPath={`url(#${clipId})`}
        />
        <path d={SHIELD_PATH} fill="none" stroke="currentColor" strokeWidth="9" />
      </svg>
      <span className="relative font-display text-sm leading-none font-extrabold text-foreground tabular-nums">
        {level}
      </span>
    </span>
  );
}

/** Contorno do selo de nível em unidades (100 x 148). */
const SHIELD_PATH =
  "M16,5.18 Q50,0 84,5.18 Q88,13.32 100,12.58 L100,124.32 Q100,130.24 94,133.2 L56,145.78 Q50,148 44,145.78 L6,133.2 Q0,130.24 0,124.32 L0,12.58 Q12,13.32 16,5.18 Z";
