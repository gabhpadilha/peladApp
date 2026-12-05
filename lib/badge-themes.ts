import type { CardThemeKey } from "@/lib/card-themes";
import type { AwardKind } from "@/types/award";

/*
 * Insígnias de prêmio (fábrica: `.claude/skills/setor-cartas/fabrica-de-insignias.md`; projeto:
 * `docs/superpowers/specs/2026-12-04-insignias-design.md`). A moldura é a peça do Gemini, recortada numa caixa igual para todas
 * (centrada no medalhão, proporção 0,8417) por `scripts/cartas/medir-insignia.py`. Selo, medalhão e placa medidos em cada peça,
 * em % da caixa. LAYOUT TRAVADO pelo dono do app em 2026-12-04: não mude as proporções do `Badge`.
 */

export type BadgeFrame = {
  src: string;
  /** Centro x, centro y e diâmetro do selo do topo (% da largura). */
  seal: [number, number, number];
  /** Centro x, centro y e diâmetro do medalhão (% da largura). */
  med: [number, number, number];
  /** Centro x, centro y, largura e altura da placa (%). */
  plate: [number, number, number, number];
  /** Cor do ícone e da rodada. */
  ink: string;
  /** Cor da marca gravada no selo. */
  mark: string;
};

export const BADGE_ASPECT = 0.8417;

type FrameKey = "ouro" | "esmeralda" | "roxo" | "campeao" | "ferro";

/** Moldura de cada peso de prêmio. */
const FRAME_OF: Partial<Record<AwardKind, FrameKey>> = {
  craque: "ouro",
  campeao_do_mes: "campeao",
  jogador_do_mes: "roxo",
  time_da_semana: "roxo",
  bola_murcha: "ferro",
};

const DESTINO_NATAL: Record<FrameKey, BadgeFrame> = {
  ouro: { src: "/insignias/destino-natal/ouro.webp?v=2", seal: [50.28, 14.7, 10.95], med: [50.0, 48.94, 49.5], plate: [50.71, 80.34, 38.98, 5.57], ink: "#ffe3a1", mark: "#3a2706" },
  esmeralda: { src: "/insignias/destino-natal/esmeralda.webp?v=2", seal: [50.78, 13.47, 11.24], med: [50.0, 48.94, 49.22], plate: [50.07, 80.31, 37.55, 5.87], ink: "#c8f7e3", mark: "#06261b" },
  roxo: { src: "/insignias/destino-natal/roxo.webp?v=2", seal: [50.53, 14.34, 11.88], med: [50.0, 48.94, 49.43], plate: [50.21, 82.4, 38.48, 6.52], ink: "#ecdfff", mark: "#f0e6ff" },
  campeao: { src: "/insignias/destino-natal/campeao.webp?v=1", seal: [50.32, 14.73, 10.88], med: [50.0, 48.94, 49.5], plate: [50.71, 80.34, 38.98, 5.57], ink: "#ffe3a1", mark: "#3a2706" },
  ferro: { src: "/insignias/destino-natal/ferro.webp?v=1", seal: [50.28, 14.7, 10.95], med: [50.0, 48.94, 49.5], plate: [50.71, 80.34, 38.98, 5.57], ink: "#2b2420", mark: "#2b2420" },
};

/**
 * Coleção de molduras de cada tema de prêmio. Dezembro de 2026 (`natal`) usa a do Destino com Natal; os prêmios de outubro e
 * novembro e os sem tema vão usar a coleção neutra (sem gorro e sem neve) quando ela chegar; até lá, a de dezembro.
 */
const COLLECTIONS: Record<CardThemeKey, Record<FrameKey, BadgeFrame>> = {
  natal: DESTINO_NATAL,
  halloween: DESTINO_NATAL,
  temporal: DESTINO_NATAL,
  default: DESTINO_NATAL,
};

export function getBadgeFrame(kind: AwardKind, theme: CardThemeKey): BadgeFrame {
  return COLLECTIONS[theme][FRAME_OF[kind] ?? "esmeralda"];
}

const MONTHS = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
const MONTH_AWARDS: ReadonlySet<AwardKind> = new Set(["jogador_do_mes", "campeao_do_mes"]);

/** O que vai na placa: a rodada ("R14") ou, nos prêmios do mês, o mês ("DEZ"). `date` é `AAAA-MM-DD`. */
export function getBadgeLabel(kind: AwardKind, round: number, date: string): string {
  return MONTH_AWARDS.has(kind) ? MONTHS[Number(date.slice(5, 7)) - 1] : `R${round}`;
}
