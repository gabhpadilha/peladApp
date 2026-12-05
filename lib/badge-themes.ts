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
  /** Cor da rodada, quando a placa pede outra cor que o medalhão (placa escura com medalhão claro, como na Bola Murcha). */
  plateInk?: string;
  /** Cor da marca gravada no selo. */
  mark: string;
  /** Largura da marca em fração do selo (padrão 0,6). Menor nos selos baixos ou ovais, para a marca caber com folga. */
  markScale?: number;
  /** Halo que gira atrás, centrado na insígnia (só nas vistas grandes; coleções em camadas, desde 2026-12-05). */
  halo?: string;
  /** Centro do halo (% da insígnia): o meio do corpo, sem o cabo da abóbora. Padrão: o meio da caixa. */
  haloAt?: [number, number];
  /** Largura do halo em % da insígnia (padrão 150). Maior quando o anel é grosso e a insígnia é alta, para ele envolver sem cortar. */
  haloSize?: number;
  /** Peças que flutuam em volta (só nas vistas grandes). */
  floaters?: readonly string[];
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

const DN = "/insignias/destino-natal";
const RUNE_FLOATERS = [1, 2, 3, 4].map((n) => `${DN}/ouro-flutuante-${n}.webp?v=1`);
const DESTINO_NATAL: Record<FrameKey, BadgeFrame> = {
  ouro: { src: "/insignias/destino-natal/ouro.webp?v=2", seal: [50.28, 14.7, 10.95], med: [50.0, 48.94, 49.5], plate: [50.71, 80.34, 38.98, 5.57], ink: "#ffe3a1", mark: "#3a2706", halo: `${DN}/ouro-halo.webp?v=1`, haloSize: 172, floaters: RUNE_FLOATERS },
  esmeralda: { src: "/insignias/destino-natal/esmeralda.webp?v=2", seal: [50.78, 13.47, 11.24], med: [50.0, 48.94, 49.22], plate: [50.07, 80.31, 37.55, 5.87], ink: "#c8f7e3", mark: "#06261b" },
  roxo: { src: "/insignias/destino-natal/roxo.webp?v=2", seal: [50.53, 14.34, 11.88], med: [50.0, 48.94, 49.43], plate: [50.21, 82.4, 38.48, 6.52], ink: "#ecdfff", mark: "#f0e6ff", halo: `${DN}/roxo-halo.webp?v=1`, haloSize: 172 },
  campeao: { src: "/insignias/destino-natal/campeao.webp?v=1", seal: [50.32, 14.73, 10.88], med: [50.0, 48.94, 49.5], plate: [50.71, 80.34, 38.98, 5.57], ink: "#ffe3a1", mark: "#3a2706", halo: `${DN}/campeao-halo.webp?v=1`, haloSize: 182 },
  ferro: { src: "/insignias/destino-natal/ferro.webp?v=1", seal: [50.28, 14.7, 10.95], med: [50.0, 48.94, 49.5], plate: [50.71, 80.34, 38.98, 5.57], ink: "#2b2420", mark: "#2b2420" },
};

/**
 * Outubro de 2026 (Halloween), em camadas (2026-12-05): abóbora para os prêmios da rodada, caveira para os do mês. Peças em
 * `docs/cartas/insignias/halloween/pecas/`, recortadas por `scripts/cartas/recortar-insignia-camadas.py` (medidas conferidas à mão).
 */
const H = "/insignias/halloween";
const PUMPKIN_FLOATERS = (color: string) => [1, 2, 3, 4].map((n) => `${H}/abobora-${color}-flutuante-${n}.webp?v=1`);
const HALLOWEEN: Record<FrameKey, BadgeFrame> = {
  ouro: { src: `${H}/abobora-ouro.webp?v=1`, seal: [49.96, 26.07, 9.71], markScale: 0.48, med: [49.8, 54.06, 41.8], plate: [49.85, 80.9, 31, 5.43], ink: "#ffe3a1", mark: "#3a2706", halo: `${H}/abobora-ouro-halo.webp?v=2`, haloAt: [49.9, 54.56], floaters: PUMPKIN_FLOATERS("ouro") },
  esmeralda: { src: `${H}/abobora-laranja.webp?v=1`, seal: [49.6, 26.12, 9.62], markScale: 0.48, med: [49.4, 53.1, 39.2], plate: [49.98, 80.99, 29.2, 4.8], ink: "#ffc58a", mark: "#3a1606", halo: `${H}/abobora-laranja-halo.webp?v=2`, haloAt: [49.9, 54.56], floaters: PUMPKIN_FLOATERS("laranja") },
  ferro: { src: `${H}/abobora-podre.webp?v=1`, seal: [49.69, 25.39, 8.5], markScale: 0.48, med: [50.2, 53.6, 40.2], plate: [49.8, 80.53, 30.4, 5.6], ink: "#2b2420", plateInk: "#e3d6bf", mark: "#2b2420" },
  roxo: { src: `${H}/caveira-roxa.webp?v=1`, seal: [49.8, 10.4, 12.2], markScale: 0.36, med: [49.46, 37.25, 36], plate: [49.6, 89.4, 27.1, 5.6], ink: "#ecdfff", mark: "#f0e6ff", halo: `${H}/caveira-roxa-halo.webp?v=1` },
  campeao: { src: `${H}/caveira-campeao.webp?v=1`, seal: [49.77, 11.18, 12.26], markScale: 0.36, med: [49.86, 36.12, 36.7], plate: [50.2, 89, 26.5, 6.5], ink: "#ffe3a1", mark: "#3a2706", halo: `${H}/caveira-campeao-halo.webp?v=1` },
};

/**
 * Novembro de 2026 (Toró), em camadas (2026-12-05): gota para os prêmios da rodada, nuvem de tempestade para os do mês. Peças em
 * `docs/cartas/insignias/toro/pecas/`, recortadas por `scripts/cartas/recortar-insignia-camadas.py` (medidas com régua ampliada).
 */
const T = "/insignias/toro";
const DROP_FLOATERS = (color: string) => [1, 2, 3, 4].map((n) => `${T}/gota-${color}-flutuante-${n}.webp?v=1`);
const TORO: Record<FrameKey, BadgeFrame> = {
  ouro: { src: `${T}/gota-ouro.webp?v=1`, seal: [50.16, 26.75, 15.9], markScale: 0.48, med: [50.5, 60.3, 42.7], plate: [49.74, 87.06, 30.7, 6.6], ink: "#ffe3a1", mark: "#3a2706", halo: `${T}/gota-ouro-halo.webp?v=1`, haloSize: 180, floaters: DROP_FLOATERS("ouro") },
  esmeralda: { src: `${T}/gota-azul.webp?v=1`, seal: [50.1, 26.84, 14.8], markScale: 0.48, med: [50.5, 60.5, 42.5], plate: [50, 87, 31.3, 6.1], ink: "#cfe6ff", mark: "#06203a", halo: `${T}/gota-azul-halo.webp?v=1`, haloSize: 180, floaters: DROP_FLOATERS("azul") },
  ferro: { src: `${T}/gota-lama.webp?v=1`, seal: [50.26, 26.97, 14], markScale: 0.48, med: [50, 60.3, 41.7], plate: [49.9, 86.9, 29, 6], ink: "#2b2420", plateInk: "#e3d6bf", mark: "#2b2420" },
  roxo: { src: `${T}/nuvem-roxa.webp?v=1`, seal: [50.1, 22.28, 10.6], markScale: 0.48, med: [50.26, 52.63, 42.2], plate: [50, 80.48, 33.3, 6.58], ink: "#ecdfff", mark: "#f0e6ff", halo: `${T}/nuvem-roxa-halo.webp?v=1` },
  campeao: { src: `${T}/nuvem-campeao.webp?v=1`, seal: [50, 22.8, 10.8], markScale: 0.48, med: [50.26, 52.85, 42.2], plate: [50, 80.48, 34.4, 6.58], ink: "#ffe3a1", mark: "#3a2706", halo: `${T}/nuvem-campeao-halo.webp?v=1` },
};

/**
 * Coleção de molduras de cada tema de prêmio. Dezembro de 2026 (`natal`) usa a do Destino com Natal, outubro (`halloween`) a de abóbora e caveira,
 * novembro (`temporal`) a de gota e nuvem; os sem tema vão usar a coleção neutra (sem gorro e sem neve) quando ela chegar; até lá, a de dezembro.
 */
const COLLECTIONS: Record<CardThemeKey, Record<FrameKey, BadgeFrame>> = {
  natal: DESTINO_NATAL,
  halloween: HALLOWEEN,
  temporal: TORO,
  default: DESTINO_NATAL,
};

/**
 * Só as conquistas grandes têm halo e flutuantes: Melhor Jogador (ouro), Time do Mês (roxo) e Campeão do Mês (decisão do dono
 * do app em 2026-12-05: "manter esse detalhe mais premium somente nas conquistas maiores"). Os destaques da rodada e a Bola
 * Murcha ficam só com a insígnia, em qualquer coleção, mesmo que a peça tenha camadas recortadas.
 */
const LAYERED_FRAMES: ReadonlySet<FrameKey> = new Set(["ouro", "roxo", "campeao"]);

export function getBadgeFrame(kind: AwardKind, theme: CardThemeKey): BadgeFrame {
  const key = FRAME_OF[kind] ?? "esmeralda";
  const frame = COLLECTIONS[theme][key];
  return LAYERED_FRAMES.has(key) ? frame : { ...frame, halo: undefined, floaters: undefined };
}

const MONTHS = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
const MONTH_AWARDS: ReadonlySet<AwardKind> = new Set(["jogador_do_mes", "campeao_do_mes"]);

/** O que vai na placa: a rodada ("R14") ou, nos prêmios do mês, o mês ("DEZ"). `date` é `AAAA-MM-DD`. */
export function getBadgeLabel(kind: AwardKind, round: number, date: string): string {
  return MONTH_AWARDS.has(kind) ? MONTHS[Number(date.slice(5, 7)) - 1] : `R${round}`;
}
