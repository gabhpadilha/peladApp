import type { CSSProperties } from "react";
import type { CardThemeKey } from "@/lib/card-themes";
import { awardDesignKind, hasSeasonalTheme, type AwardKind } from "@/types/award";

/** Prêmios de zoeira: a carta cai e amassa, sem raios nem faíscas. */
export const ZOEIRA_AWARDS: readonly AwardKind[] = ["bola_murcha", "fominha"];

/**
 * Cor da moldura do prêmio no tema da carta, exposta como `--reveal-color`
 * para as classes da revelação (brilho, raios, ícone).
 */
export function revealColorStyle(kind: AwardKind, theme: CardThemeKey): CSSProperties {
  const isThemed = theme !== "default" && hasSeasonalTheme(kind);
  const designKind = awardDesignKind(kind);
  const token = `--award-${designKind.replaceAll("_", "-")}${isThemed ? `-${theme}` : ""}-frame`;
  return { "--reveal-color": `var(${token})` } as CSSProperties;
}

/**
 * Visual do pacote, do fundo e dos campinhos em cada tema (classes literais para o Tailwind). O tema
 * é o da rodada: o pacote de uma rodada de outubro continua de Halloween (pedido do dono do app em
 * 2026-10-31: capa e campinho no tema do evento).
 */
export const PACK_THEMES: Record<
  CardThemeKey,
  {
    screen: string;
    cap: string;
    body: string;
    text: string;
    border: string;
    label: string | null;
    /** Arte do evento na capa do pacote (a do Melhor Jogador do tema). */
    art: string | null;
    /** Campinho dos destaques e dos times: o mesmo cenário da mesa tática (`public/mesa/<tema>.webp`). */
    field: string;
  }
> = {
  default: {
    screen: "bg-[radial-gradient(circle_at_50%_40%,oklch(0.22_0.02_160),oklch(0.1_0.01_160)_70%)]",
    cap: "bg-linear-to-b from-award-craque-frame to-[oklch(0.62_0.12_75)]",
    body: "bg-linear-160 from-[oklch(0.3_0.02_85)] to-award-craque-to",
    text: "text-award-craque-foreground",
    border: "border-award-craque-frame/60",
    label: null,
    art: null,
    field: "bg-[repeating-linear-gradient(0deg,rgb(255_255_255/0.015)_0_40px,transparent_40px_80px)] bg-card",
  },
  halloween: {
    screen: "bg-[radial-gradient(circle_at_50%_40%,oklch(0.2_0.04_300),oklch(0.09_0.015_300)_70%)]",
    cap: "bg-linear-to-b from-award-craque-halloween-frame to-[oklch(0.6_0.16_45)]",
    body: "bg-linear-160 from-[oklch(0.3_0.08_300)] to-award-craque-halloween-to",
    text: "text-award-craque-halloween-foreground",
    border: "border-award-craque-halloween-frame/60",
    label: "Halloween",
    art: "bg-[url(/cartas/fundos/premio-craque-halloween.webp)]",
    field: "bg-[#0b0f07] bg-[url(/mesa/halloween.webp)] bg-[length:100%_100%]",
  },
  temporal: {
    screen: "bg-[radial-gradient(circle_at_50%_40%,oklch(0.22_0.04_255),oklch(0.08_0.02_260)_70%)]",
    cap: "bg-linear-to-b from-award-craque-temporal-frame to-[oklch(0.66_0.13_85)]",
    body: "bg-linear-160 from-[oklch(0.3_0.06_250)] to-award-craque-temporal-to",
    text: "text-award-craque-temporal-foreground",
    border: "border-award-craque-temporal-frame/60",
    label: "Toró",
    art: "bg-[url(/cartas/fundos/premio-craque-temporal.webp)]",
    field: "bg-[#060a12] bg-[url(/mesa/temporal.webp)] bg-[length:100%_100%]",
  },
  // Natal: capa do pacote com a arte da carta-base dos prêmios de dezembro e o campinho com o cenário da mesa.
  natal: {
    screen: "bg-[radial-gradient(circle_at_50%_40%,oklch(0.24_0.05_155),oklch(0.09_0.02_155)_70%)]",
    cap: "bg-linear-to-b from-[oklch(0.55_0.18_25)] to-[oklch(0.72_0.13_85)]",
    body: "bg-linear-160 from-[oklch(0.32_0.12_25)] to-[oklch(0.16_0.06_155)]",
    text: "text-red-100",
    border: "border-red-300/50",
    label: "Natal",
    art: "bg-[url(/cartas/fundos/premium-natal-craque.webp)]",
    field: "bg-[#0c2318] bg-[url(/mesa/natal.webp)] bg-[length:100%_100%]",
  },
};
