/**
 * Pacotes de skins (design em docs/superpowers/specs/2026-11-07-pacotes-design.md): ao fechar a rodada, quem jogou ganha um
 * pacote lacrado; o sorteio é do banco. Aqui ficam só os nomes e textos (as chances e as moedas das repetidas são dados do banco).
 */
export type PackTier = "A" | "B" | "C" | "D";
export type PackRarity = "comum" | "rara" | "epica" | "lendaria";

export const PACK_TIER_NAMES: Record<PackTier, string> = {
  A: "Pacote Craque",
  B: "Pacote Destaque",
  C: "Pacote Pelada",
  D: "Pacote Reserva",
};

/**
 * Preço dos pacotes da Loja, em CanchaCoins (tabela, antes de promoção). Referência: um jogador médio junta uns 250 CC por mês e o topo do ranking bem mais; os valores são de luxo (as skins dos pacotes de rodada saem de graça)
 * (ver faixas do Mercado em `lib/market.ts`): para ajustar, é só mudar aqui, o servidor cobra o que está aqui.
 */
export const PACK_SHOP_PRICES: Record<PackTier, number> = { A: 1000, B: 700, C: 400, D: 200 };

/**
 * O que cada pacote da Loja traz (2026-12-23): quantas skins e a raridade mínima garantida de uma delas. Só para mostrar; quem sorteia
 * é o banco (`draw_shop_pack`), então mude os dois juntos. Os pacotes ganhos no jogo não têm isso.
 */
export const PACK_SHOP_CONTENTS: Record<PackTier, { size: number; guaranteed: PackRarity | null }> = {
  A: { size: 3, guaranteed: "epica" },
  B: { size: 2, guaranteed: "rara" },
  C: { size: 1, guaranteed: null },
  D: { size: 1, guaranteed: null },
};

/** "3 skins · 1 épica ou melhor garantida" (ou só "1 skin"). */
export function shopPackContentsLabel(tier: PackTier): string {
  const { size, guaranteed } = PACK_SHOP_CONTENTS[tier];
  const count = size === 1 ? "1 skin" : `${size} skins`;
  return guaranteed ? `${count} · 1 ${PACK_RARITY_NAMES[guaranteed].toLowerCase()} ou melhor garantida` : count;
}

export const PACK_SHOP_TIERS: readonly PackTier[] = ["A", "B", "C", "D"];

export const PACK_RARITY_NAMES: Record<PackRarity, string> = {
  comum: "Comum",
  rara: "Rara",
  epica: "Épica",
  lendaria: "Lendária",
};

export const PACK_RARITY_ORDER: readonly PackRarity[] = ["comum", "rara", "epica", "lendaria"];

export function isPackTier(value: string): value is PackTier {
  return value === "A" || value === "B" || value === "C" || value === "D";
}

export function isPackRarity(value: string): value is PackRarity {
  return PACK_RARITY_ORDER.includes(value as PackRarity);
}

/**
 * Raridade de cada skin, pela régua do dono do app (2026-11-08; ver `CLAUDE.md`): aparece escrita embaixo do nome da carta na Loja e em Eu → Minhas
 * cartas (`CardSkinTile`). Skin nova de pacote entra aqui junto com a entrada em `CARD_SKINS`.
 */
export const SKIN_RARITIES: Readonly<Record<string, PackRarity>> = {
  esmeralda: "epica",
  safira: "epica",
  ametista: "epica",
  rubi: "epica",
  icone: "epica",
  lobisomem: "rara",
  vampiro: "rara",
  nuvem: "epica",
  relampago: "epica",
  lenda: "epica",
  destino: "lendaria",
  diluvio: "lendaria",
  aguaceiro: "rara",
  chuvavioleta: "rara",
  nublado: "comum",
  neblina: "comum",
  chuvaesmeralda: "rara",
  chuvarubi: "rara",
  cerracao: "comum",
  crepusculo: "comum",
  tormenta: "lendaria",
  embuste: "lendaria",
  rajada: "epica",
  pedreira: "epica",
  cartada: "epica",
  ima: "epica",
  miragem: "epica",
  elastico: "epica",
  labareda: "epica",
  garra: "epica",
  forja: "comum",
  geada: "comum",
  brasa: "comum",
  ferro: "comum",
  runas: "rara",
  runasgelo: "rara",
  runasfogo: "rara",
  runasouro: "rara",
  bronze: "comum",
  sombra: "comum",
  runasarcanas: "rara",
  runasprata: "rara",
  granizo: "epica",
  enxurrada: "epica",
  ciclone: "epica",
  marerei: "lendaria",
};

export function getSkinRarity(skin: string | null | undefined): PackRarity | null {
  return skin ? (SKIN_RARITIES[skin] ?? null) : null;
}

/** Um pacote do jogador. A skin e a raridade só vêm depois de aberto (o banco não as entrega antes). */
export type MyPack = {
  id: string;
  /** `null` no pacote comprado na Loja (não nasce de rodada). */
  matchId: string | null;
  round: number | null;
  /** Mês do conjunto (`AAAA-MM`). */
  month: string;
  tier: PackTier;
  /** Chance real de cada raridade neste pacote, em % (já com a proteção contra azar). */
  odds: Partial<Record<PackRarity, number>>;
  openedAt: string | null;
  /** Quando o pacote foi entregue (o aviso do bônus diário mostra os de hoje). */
  createdAt: string;
  skin: string | null;
  rarity: PackRarity | null;
  wasDuplicate: boolean;
  coinsAwarded: number;
  /**
   * `round` = ganhou ao fechar uma rodada · `goal` = ganhou cumprindo um objetivo do mês · `shop` = comprou na Loja · `gift` = presente
   * (boas-vindas) · `monthly` = prêmio do ranking de pontos do mês · `login_day`/`login_week`/`login_month` = bônus diário (dia de pacote,
   * semana e Pacote do Mês) · `garra` = Pacote Lendário (Garra cheia) · `arcade_week` = objetivo da semana do Cancha Arcade (épica
   * garantida) · `arcade_rank` = ranking da semana do Cancha Arcade (1º Destaque, 2º e 3º Pelada).
   */
  source: PackSource;
  /** CanchaCoins pagas (só no pacote da Loja). */
  price: number | null;
  /** Quantas skins o pacote traz (prêmio do mês: 4 para o 1º, 3 para o 2º e o 3º; Pacote do Mês: 5; Pacote Lendário: 3; Craque da Loja: 3 e Destaque da Loja: 2; o resto: 1). */
  size: number;
  /** Posição no ranking de pontos do mês (só nos pacotes de prêmio do mês). */
  place: number | null;
  /** Skins de um pacote de várias, da mais rara para a mais comum (só depois de aberto). */
  items: PackItem[] | null;
};

export type PackSource =
  | "round" | "goal" | "shop" | "gift" | "monthly" | "login_day" | "login_week" | "login_month" | "garra" | "arcade_week" | "arcade_rank";

const PACK_SOURCES: ReadonlySet<string> = new Set<PackSource>([
  "round", "goal", "shop", "gift", "monthly", "login_day", "login_week", "login_month", "garra", "arcade_week", "arcade_rank",
]);

export function isPackSource(value: string): value is PackSource {
  return PACK_SOURCES.has(value);
}

/** Pacotes com nome próprio (os outros se chamam pela faixa, `PACK_TIER_NAMES`). */
export function getPackName(pack: Pick<MyPack, "tier" | "source">): string {
  if (pack.source === "garra") return "Pacote Lendário";
  if (pack.source === "login_month") return "Pacote do Mês";
  return PACK_TIER_NAMES[pack.tier];
}

/** Uma skin de dentro de um pacote aberto. */
export type PackItem = { skin: string; rarity: PackRarity; wasDuplicate: boolean };

/** A skin que a animação mostra (a mais rara) e, nos pacotes de várias, todas as skins (da mais rara para a mais comum). */
export type OpenedPack = { skin: string; rarity: PackRarity; wasDuplicate: boolean; coinsAwarded: number; items: PackItem[] | null };

const MONTH_FULL_NAMES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** Prêmio do mês: `1, "2026-11"` → "Campeão de novembro"; `2` → "2º lugar de novembro". */
export function monthlyPrizeLabel(place: number | null, month: string): string {
  const monthName = MONTH_FULL_NAMES[Number(month.slice(5, 7)) - 1] ?? month;
  if (place === 1) return `Campeão de ${monthName}`;
  return place ? `${place}º lugar de ${monthName}` : `Ranking de ${monthName}`;
}
