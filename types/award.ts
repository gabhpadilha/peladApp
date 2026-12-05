import type { CardThemeKey } from "@/lib/card-themes";
import type { Player } from "@/types/player";

type PlayerRole = Player["role"];

/**
 * Cartas especiais em jogo, na ordem em que aparecem na UI.
 * `craque` é o Melhor Jogador e `gol` é o Gol da Rodada (chaves antigas no banco).
 */
export const AWARD_KINDS = [
  "craque",
  "gol",
  // Goleador da Rodada (2026-11-01): mais gols confirmados pelos colegas; `votes` = os gols.
  "goleador",
  "atacante",
  "criativo",
  "defensor",
  "goleiro",
  "bola_murcha",
  "jogador_do_mes",
  // Campeão do Mês (2026-11-02): quem vence o ranking de pontos do mês.
  "campeao_do_mes",
] as const;

/**
 * Prêmios que saíram do jogo: o tipo ainda aceita (cartas já ganhas), ninguém ganha mais.
 * Fair Play e Fominha em 2026-10-21; Foguete, Garçom, Drible e Motor em 2026-10-29, quando os
 * prêmios das estatísticas passaram a seguir as 3 da carta (Ataque, Criação, Defesa); o Time
 * da Semana no mesmo dia (com um prêmio por função, perdeu o sentido).
 */
type RetiredAwardKind = "fair_play" | "fominha" | "foguete" | "garcom" | "drible" | "motor" | "time_da_semana";

export type AwardKind = (typeof AWARD_KINDS)[number] | RetiredAwardKind;

/** Posição do prêmio na ordem da UI (os que saíram do jogo vão para o fim). */
export function awardOrder(kind: AwardKind): number {
  const index = (AWARD_KINDS as readonly AwardKind[]).indexOf(kind);
  return index === -1 ? AWARD_KINDS.length : index;
}

/** Prêmios por voto: só o Gol da Rodada (o único que não dá para tirar das notas; decisão do dono do app). */
export const VOTE_AWARD_KINDS = ["gol"] as const;
export type VoteAwardKind = (typeof VOTE_AWARD_KINDS)[number];

/** Notas mínimas recebidas na rodada para concorrer aos prêmios das notas (igual ao banco; o nome vem do antigo Time da Semana). */
export const TEAM_OF_THE_WEEK_MIN_RATINGS = 3;

/**
 * Prêmios que saem das notas da rodada (`compute_match_awards`) e o que decide:
 * a nota média (Melhor Jogador entre todos, Melhor Goleiro no gol) ou a média de uma
 * das 3 estatísticas da carta (só linha), pela posição em que a pessoa jogou na rodada.
 * `score` da carta guarda essa média (1–10).
 */
export const STAT_AWARD_SOURCES: Partial<Record<AwardKind, { label: string; short: string }>> = {
  craque: { label: "Nota da rodada", short: "nota" },
  goleiro: { label: "Nota da rodada", short: "nota" },
  foguete: { label: "Velocidade na rodada", short: "VEL" },
  atacante: { label: "Ataque na rodada", short: "ATQ" },
  criativo: { label: "Criação na rodada", short: "CRI" },
  garcom: { label: "Passe na rodada", short: "PAS" },
  drible: { label: "Drible na rodada", short: "DRI" },
  defensor: { label: "Defesa na rodada", short: "DEF" },
  // Cartas antigas (prêmios por atributo, até 2026-10-29).
  motor: { label: "Físico na rodada", short: "FIS" },
  bola_murcha: { label: "Nota da rodada", short: "nota" },
};

/**
 * Visual de cada prêmio (proposta do dono do app em 2026-10-21): o Melhor
 * Jogador, o Time da Semana e a Bola Murcha têm o seu; os destaques (Gol e os
 * prêmios das estatísticas) usam todos o visual do Gol, e só o ícone muda.
 */
export function awardDesignKind(kind: AwardKind): AwardDesignKind {
  switch (kind) {
    case "craque":
    case "bola_murcha":
    case "time_da_semana":
    case "jogador_do_mes":
    case "campeao_do_mes":
      return kind;
    // Carta antiga de Fominha veste a zoeira.
    case "fominha":
      return "bola_murcha";
    default:
      return "gol";
  }
}

/** Os únicos visuais de carta especial (cada um com as versões dos temas). */
export type AwardDesignKind = "craque" | "gol" | "bola_murcha" | "time_da_semana" | "jogador_do_mes" | "campeao_do_mes";

/** O atributo que deu o prêmio, destacado na carta (VEL no Foguete, DRI no Drible…). */
export const AWARD_ATTRIBUTES: Partial<Record<AwardKind, string>> = {
  foguete: "vel",
  atacante: "chu",
  garcom: "pas",
  drible: "dri",
  defensor: "def",
  motor: "fis",
};

/** Prêmios das estatísticas da linha: os "Destaques da rodada" na revelação (+ Goleiro e Gol). */
export const ATTRIBUTE_AWARD_KINDS = ["atacante", "criativo", "defensor"] as const;

/** Notas mínimas recebidas no mês para concorrer ao Time do Mês (igual ao banco). */
export const PLAYER_OF_THE_MONTH_MIN_RATINGS = 5;

/**
 * O Time do Mês e a Bola Murcha (2026-10-29) têm visual próprio e não vestem o tema
 * sazonal; os outros prêmios vestem o tema do mês.
 */
export function hasSeasonalTheme(kind: AwardKind): boolean {
  return kind !== "jogador_do_mes" && kind !== "campeao_do_mes" && awardDesignKind(kind) !== "bola_murcha";
}

/** Quem pode receber o voto: o banco confere de novo (`guard_round_vote`). */
type AwardEligibility = "all" | PlayerRole;

export const AWARD_LABELS: Record<
  AwardKind,
  { title: string; question: string; hint: string; eligibility: AwardEligibility }
> = {
  craque: {
    title: "Melhor Jogador",
    question: "",
    hint: "A maior nota da rodada, na linha ou no gol. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "outfield",
  },
  gol: {
    title: "Gol da Rodada",
    question: "Quem fez o gol mais bonito?",
    hint: "O golaço da rodada. A carta vem com +1 em cada atributo.",
    eligibility: "all",
  },
  goleador: {
    title: "Goleador da Rodada",
    question: "",
    hint: "Mais gols confirmados na rodada (3 colegas confirmam). Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "all",
  },
  // Saiu do jogo (2026-10-29): fica só para cartas antigas.
  foguete: {
    title: "Foguete da Rodada",
    question: "",
    hint: "A maior nota de velocidade (VEL) da rodada na linha. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "outfield",
  },
  // Saiu do jogo (2026-10-29): fica só para cartas antigas.
  garcom: {
    title: "Garçom da Rodada",
    question: "",
    hint: "A maior nota de passe (PAS) da rodada na linha. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "outfield",
  },
  // Saiu do jogo (2026-10-29): fica só para cartas antigas.
  motor: {
    title: "Motor da Rodada",
    question: "",
    hint: "A maior nota de físico (FIS) da rodada na linha. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "outfield",
  },
  // Saiu do jogo (2026-10-29): fica só para cartas antigas.
  drible: {
    title: "Drible da Rodada",
    question: "",
    hint: "A maior nota de drible (DRI) da rodada na linha. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "outfield",
  },
  atacante: {
    title: "Melhor Atacante",
    question: "",
    hint: "A maior média de Ataque (velocidade + chute) da rodada na linha. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "outfield",
  },
  defensor: {
    title: "Melhor Defensor",
    question: "",
    hint: "A maior média de Defesa (defesa + físico) da rodada na linha. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "outfield",
  },
  criativo: {
    title: "Mais Criativo",
    question: "",
    hint: "A maior média de Criação (passe + drible) da rodada na linha. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "outfield",
  },
  goleiro: {
    title: "Melhor Goleiro",
    question: "",
    hint: "A maior nota da rodada no gol. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "goalkeeper",
  },
  // Saiu do jogo (2026-10-21): fica só para cartas antigas.
  fair_play: {
    title: "Fair Play",
    question: "",
    hint: "Saiu do jogo.",
    eligibility: "all",
  },
  // Saiu do jogo (2026-10-21): fica só para cartas antigas.
  fominha: {
    title: "Fominha",
    question: "",
    hint: "Saiu do jogo.",
    eligibility: "all",
  },
  bola_murcha: {
    title: "Bola Murcha",
    question: "",
    hint: "A menor nota da rodada na linha. Sem voto. Vale a zoeira (a carta não tem bônus).",
    eligibility: "outfield",
  },
  // Saiu do jogo (2026-10-29): fica só para cartas antigas.
  time_da_semana: {
    title: "Time da Semana",
    question: "",
    hint: `As 4 maiores notas da linha e a maior do gol na rodada (com pelo menos ${TEAM_OF_THE_WEEK_MIN_RATINGS} notas). Sem voto.`,
    eligibility: "all",
  },
  jogador_do_mes: {
    title: "Time do Mês",
    question: "",
    hint: "Os 5 primeiros do ranking de pontos do mês (linha e gol juntos), ao fechar a rodada da última quinta. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "all",
  },
  campeao_do_mes: {
    title: "Campeão do Mês",
    question: "",
    hint: "Quem terminou o mês em primeiro no ranking de pontos, ao fechar a rodada da última quinta. Sem voto. A carta vem com +1 em cada atributo.",
    eligibility: "all",
  },
};

/** Rótulo da regra de quem concorre ("Só goleiros"), ou `null` se vale para todos. */
export const ELIGIBILITY_LABELS: Record<AwardEligibility, string | null> = {
  all: null,
  outfield: "Só jogadores de linha",
  goalkeeper: "Só goleiros",
};

/** O jogador pode receber voto nesse prêmio? */
export function canReceiveVote(kind: VoteAwardKind, role: PlayerRole): boolean {
  const { eligibility } = AWARD_LABELS[kind];
  return eligibility === "all" || eligibility === role;
}

/**
 * Carta especial colecionável: foto congelada do jogador no dia do prêmio.
 * `card` traz OVR/atributos da carta (com o bônus) e o apelido/foto atuais.
 */
/** Insígnia que o jogador colocou na carta (até 3, na ordem do arco): o que o `Badge` precisa para se desenhar. */
export type CardBadge = {
  /** Id do prêmio. */
  id: string;
  kind: AwardKind;
  theme: CardThemeKey;
  round: number;
  /** Data do jogo, `AAAA-MM-DD`. */
  date: string;
};

export type Award = {
  id: string;
  kind: AwardKind;
  theme: CardThemeKey;
  /** Votos recebidos; nos prêmios das notas, quantas notas recebeu na rodada (no Time do Mês, no mês). */
  votes: number;
  /**
   * Nos prêmios das notas: a média (1–10) que decidiu (nota da rodada, do mês ou
   * do atributo, ver `STAT_AWARD_SOURCES`). `null` nos prêmios por voto e nas
   * cartas antigas, de quando Melhor Jogador, Drible etc. eram votados.
   */
  score: number | null;
  matchId: string;
  round: number;
  /** Data do jogo, `AAAA-MM-DD`. */
  date: string;
  memberId: string;
  card: Player;
};

const scoreFormatter = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Nota da rodada (1–10) com uma casa: "8,6". */
export function formatRoundScore(score: number): string {
  return scoreFormatter.format(score);
}

/** "6 votos"; nos prêmios das notas, a média que decidiu: "nota 8,6", "DRI 8,7", "média 8,6 no mês". */
export function formatAwardResult(award: Pick<Award, "kind" | "votes" | "score">): string {
  if (award.kind === "time_da_semana") {
    return award.score === null ? "Time da Semana" : `nota ${formatRoundScore(award.score)}`;
  }
  if (award.kind === "jogador_do_mes") {
    // Cartas de outubro guardam a média do mês; a partir de novembro, os pontos do ranking do mês.
    if (award.score !== null) return `média ${formatRoundScore(award.score)} no mês`;
    return award.votes > 0 ? `${award.votes} pontos no mês` : "Time do Mês";
  }
  if (award.kind === "campeao_do_mes") {
    return award.votes === 0 ? "Campeão do Mês" : `${award.votes} pontos no mês`;
  }
  if (award.kind === "goleador") return award.votes === 1 ? "1 gol" : `${award.votes} gols`;
  const source = STAT_AWARD_SOURCES[award.kind];
  if (source && award.score !== null) return `${source.short} ${formatRoundScore(award.score)}`;
  return `${award.votes} ${award.votes === 1 ? "voto" : "votos"}`;
}

/** Prêmio que saiu das notas (tem a média que decidiu), e não de voto. */
export function isScoredAward(award: Pick<Award, "kind" | "score">): boolean {
  return award.score !== null;
}
