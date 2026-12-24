import { LOGIN_DAY_COINS, LOGIN_LAUNCH_DATE } from "@/lib/daily-login";
import { getRoundPenalty } from "@/lib/round-rules";
import { computeCareerCard, computeRoundCard, computeRoundOvr, getRoundScore, type CareerCard, type RoundCard } from "@/lib/ovr";
import { getClosedMatches } from "@/lib/players";
import { AWARD_LABELS, type AwardKind } from "@/types/award";
import { isOvrEvaluation, type Evaluation, type Match } from "@/types/match";

/*
 * XP, nível e CanchaCoins, sempre calculados do histórico (rodadas fechadas),
 * como o OVR: quem já jogou começa com o nível certo e as regras podem mudar
 * sem perder nada. O XP nunca cai. Valores aprovados pelo dono do app (2026-10-21).
 */

/** XP de uma rodada: nota recebida (escala 0–99, ex.: 7,5 → 75) + bônus. */
const XP_HIGH_SCORE_BONUS = { 90: 40, 80: 20 } as const;
const XP_SUBMITTED = 10;
const XP_BEST_PLAYER = 60;
const XP_OTHER_POSITIVE_AWARD = 30;
/** Por gol confirmado (3 "sim"): a única estatística real do jogo (decisão do dono do app em 2026-11-01). */
const XP_PER_GOAL = 10;
/**
 * XP dos prêmios caiu em 2026-11-01 (pedido do dono do app: concentrava o nível nos mesmos jogadores).
 * As rodadas jogadas antes continuam com o valor antigo, para ninguém perder nível nem saldo.
 */
const AWARD_XP_CUTOFF = "2026-11-01";
const LEGACY_XP_BEST_PLAYER = 100;
const LEGACY_XP_OTHER_POSITIVE_AWARD = 60;

/** CanchaCoins de uma rodada. Jogar subiu de 20 para 40 no lançamento do bônus diário (pedido do dono do app em 2026-12-03, só daqui para frente). */
const COINS_PLAYED = 150;
const LEGACY_COINS_PLAYED = 20;
/**
 * Moedas da rodada subiram em 2026-12-20 (pedido do dono do app: quem joga todas as rodadas tinha poucas moedas para abrir pacotes).
 * Valem só nas rodadas a partir dessa data; as anteriores continuam com o valor antigo, para o saldo de ninguém pular de uma vez.
 */
const COINS_BOOST_DATE = "2026-12-20";
const PRE_BOOST_COINS_PLAYED = 40;
const COINS_SUBMITTED = 10;
const COINS_SCORE_BONUS = { 90: 90, 80: 60, 70: 30 } as const;
const PRE_BOOST_COINS_SCORE_BONUS = { 90: 30, 80: 20, 70: 10 } as const;
const COINS_OVR_UP = 10;
const COINS_BEST_PLAYER = 60;
const COINS_OTHER_POSITIVE_AWARD = 30;
const COINS_PER_LEVEL = 20;
const COINS_PER_GOAL = 20;
const PRE_BOOST_COINS_PER_GOAL = 5;
/** Bônus de primeiro login: todo jogador começa com ele (aviso na home). */
export const WELCOME_BONUS_COINS = 150;

/** As regras como aparecem para o jogador (Loja e perfil), tiradas das mesmas constantes. */
export const COIN_RULES = [
  { label: "Bônus de boas-vindas", value: `+${WELCOME_BONUS_COINS}` },
  { label: "Jogar uma rodada", value: `+${COINS_PLAYED}` },
  { label: "Bônus diário (entrar no app)", value: `+${LOGIN_DAY_COINS} por dia` },
  { label: "Enviar as suas notas", value: `+${COINS_SUBMITTED}` },
  { label: "Nota 7+ / 8+ / 9+", value: `+${COINS_SCORE_BONUS[70]} / +${COINS_SCORE_BONUS[80]} / +${COINS_SCORE_BONUS[90]}` },
  { label: "OVR subiu na rodada", value: `+${COINS_OVR_UP}` },
  { label: "Gol confirmado", value: `+${COINS_PER_GOAL} cada` },
  { label: "Melhor Jogador", value: `+${COINS_BEST_PLAYER}` },
  { label: "Time do Mês", value: `+${COINS_BEST_PLAYER}` },
  { label: "Outros prêmios positivos", value: `+${COINS_OTHER_POSITIVE_AWARD}` },
  { label: "Subir de nível", value: `+${COINS_PER_LEVEL}` },
  { label: "Cancha Arcade (1 série de cada modo por dia, pelos gols)", value: "até +75 cada" },
] as const;

export const XP_RULES = [
  { label: "Nota da rodada × 10", value: "7,5 → 75 XP" },
  { label: "Nota 8+ / 9+", value: `+${XP_HIGH_SCORE_BONUS[80]} / +${XP_HIGH_SCORE_BONUS[90]} XP` },
  { label: "Enviar as suas notas", value: `+${XP_SUBMITTED} XP` },
  { label: "Gol confirmado", value: `+${XP_PER_GOAL} XP cada` },
  { label: "Melhor Jogador", value: `+${XP_BEST_PLAYER} XP` },
  { label: "Time do Mês", value: `+${XP_BEST_PLAYER} XP` },
  { label: "Outros prêmios positivos", value: `+${XP_OTHER_POSITIVE_AWARD} XP` },
] as const;

/** Prêmios de zoeira: não dão nem tiram nada. */
const NON_POSITIVE_AWARDS: ReadonlySet<AwardKind> = new Set(["fominha", "bola_murcha"]);

/** XP para ir do nível `level` ao seguinte: 60, 70, 80… (no começo, um nível por jogo). */
export function xpForNextLevel(level: number): number {
  return 60 + 10 * level;
}

export type LevelProgress = {
  level: number;
  /** XP acumulado dentro do nível atual. */
  xpIntoLevel: number;
  /** XP que o nível atual pede para subir. */
  xpNeeded: number;
};

export function getLevelProgress(xp: number): LevelProgress {
  let level = 0;
  let remaining = xp;
  while (remaining >= xpForNextLevel(level)) {
    remaining -= xpForNextLevel(level);
    level++;
  }
  return { level, xpIntoLevel: remaining, xpNeeded: xpForNextLevel(level) };
}

export type Progression = LevelProgress & {
  xp: number;
  /** CanchaCoins ganhas no total (o saldo desconta as compras). */
  coinsEarned: number;
};

export type ProgressionAward = { kind: AwardKind; matchId: string; memberId: string };

type ProgressionInput = {
  playerId: string;
  matches: readonly Match[];
  /** Notas das rodadas fechadas (anônimas). */
  evaluations: readonly Evaluation[];
  awards: readonly ProgressionAward[];
  /** `matchId:memberId` de quem enviou notas em cada rodada fechada. */
  submissions: ReadonlySet<string>;
  /** Gols confirmados (3 "sim") por `matchId:memberId`. */
  confirmedGoals: ReadonlyMap<string, number>;
};

// Performance: os limites de cada tabela são ordenados uma vez só (antes, a cada
// chamada: Object.keys + map + sort por jogador e por rodada).
const sortedThresholds = new WeakMap<object, number[]>();

function pickBonus(score: number, table: Readonly<Record<number, number>>): number {
  let thresholds = sortedThresholds.get(table);
  if (!thresholds) {
    thresholds = Object.keys(table)
      .map(Number)
      .toSorted((a, b) => b - a);
    sortedThresholds.set(table, thresholds);
  }
  const threshold = thresholds.find((value) => score >= value);
  return threshold === undefined ? 0 : (table[threshold] ?? 0);
}

export function submissionKey(matchId: string, memberId: string): string {
  return `${matchId}:${memberId}`;
}

/** Uma linha do que a rodada deu ao jogador (tela "Você ganhou" depois do pacote). */
export type RoundGain = {
  key: string;
  label: string;
  /** Ex.: "7,8 × 10" na nota, "74 → 75" no OVR. */
  detail?: string;
  xp: number;
  coins: number;
};

const scoreFormatter = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const NO_EVALUATIONS: readonly Evaluation[] = [];
const NO_AWARDS: readonly ProgressionAward[] = [];

/**
 * Performance: índice `jogador → rodada → itens`, montado uma vez por lista e
 * reaproveitado (WeakMap pela própria lista, sem vazar memória entre requisições).
 * Antes, `walkRounds` filtrava todas as notas e todos os prêmios a cada rodada de
 * cada jogador: O(jogadores × rodadas × notas) só para a home. Agora cada lista é
 * percorrida uma vez e a busca por rodada é O(1).
 */
const evaluationIndexes = new WeakMap<readonly Evaluation[], Map<string, Map<string, Evaluation[]>>>();
const awardIndexes = new WeakMap<readonly ProgressionAward[], Map<string, Map<string, ProgressionAward[]>>>();

function indexByPlayerAndMatch<Item>(
  items: readonly Item[],
  cacheMap: WeakMap<readonly Item[], Map<string, Map<string, Item[]>>>,
  keysOf: (item: Item) => { playerId: string; matchId: string },
): Map<string, Map<string, Item[]>> {
  const cached = cacheMap.get(items);
  if (cached) return cached;
  const index = new Map<string, Map<string, Item[]>>();
  for (const item of items) {
    const { playerId, matchId } = keysOf(item);
    let byMatch = index.get(playerId);
    if (!byMatch) index.set(playerId, (byMatch = new Map()));
    const list = byMatch.get(matchId);
    // A ordem original é mantida: as somas (e o arredondamento) ficam idênticas.
    if (list) list.push(item);
    else byMatch.set(matchId, [item]);
  }
  cacheMap.set(items, index);
  return index;
}

/** Rodada a rodada (só as fechadas), na ordem: o que cada uma deu ao jogador. */
function* walkRounds({ playerId, matches, evaluations, awards, submissions, confirmedGoals }: ProgressionInput) {
  let previousOvr: number | null = null;
  let previousCard: CareerCard | null = null;
  // OVR de carreira (média dos OVRs das últimas 5 rodadas + bônus de gols delas), acumulado rodada a rodada.
  const ovrEvaluations: Evaluation[] = [];
  const goalsByMatch = new Map<string, number>();
  const penaltyByMatch = new Map<string, number>();
  const roundOrder = new Map<string, number>();
  const evaluationsByMatch = indexByPlayerAndMatch(evaluations, evaluationIndexes, (evaluation) => evaluation).get(playerId);
  const awardsByMatch = indexByPlayerAndMatch(awards, awardIndexes, (award) => ({
    playerId: award.memberId,
    matchId: award.matchId,
  })).get(playerId);

  for (const match of getClosedMatches(matches)) {
    const received = evaluationsByMatch?.get(match.id) ?? NO_EVALUATIONS;
    const playerAwards = awardsByMatch?.get(match.id) ?? NO_AWARDS;
    // OVR só com as notas na posição do cadastro; a nota da rodada (XP e moedas) usa todas.
    for (const evaluation of received) {
      if (isOvrEvaluation(evaluation)) ovrEvaluations.push(evaluation);
    }
    roundOrder.set(match.id, match.round);
    goalsByMatch.set(match.id, confirmedGoals.get(submissionKey(match.id, playerId)) ?? 0);
    const penalty = getRoundPenalty(match, playerId);
    if (penalty > 0) penaltyByMatch.set(match.id, penalty);
    const careerCard = computeCareerCard(ovrEvaluations, roundOrder, goalsByMatch, penaltyByMatch);
    const ovr = careerCard.ovr;
    const gains: RoundGain[] = [];
    const isLegacyRound = match.date < AWARD_XP_CUTOFF;
    const isBoostedRound = match.date >= COINS_BOOST_DATE;
    const bestPlayerXp = isLegacyRound ? LEGACY_XP_BEST_PLAYER : XP_BEST_PLAYER;
    const otherAwardXp = isLegacyRound ? LEGACY_XP_OTHER_POSITIVE_AWARD : XP_OTHER_POSITIVE_AWARD;

    if (match.presentPlayerIds.includes(playerId)) {
      const score = getRoundScore(match.date, received);
      if (score !== null) {
        const xpBonus = pickBonus(score, XP_HIGH_SCORE_BONUS);
        const bonusLabel = score >= 90 ? " + bônus nota 9+" : score >= 80 ? " + bônus nota 8+" : "";
        gains.push({
          key: "score",
          label: "Nota da rodada",
          detail: `${scoreFormatter.format(score / 10)} × 10${bonusLabel}`,
          xp: score + xpBonus,
          coins: pickBonus(score, isBoostedRound ? COINS_SCORE_BONUS : PRE_BOOST_COINS_SCORE_BONUS),
        });
      }
      for (const award of playerAwards) {
        if (NON_POSITIVE_AWARDS.has(award.kind)) continue;
        if (award.kind === "jogador_do_mes" || award.kind === "campeao_do_mes") continue;
        const isBestPlayer = award.kind === "craque";
        gains.push({
          key: `award-${award.kind}`,
          label: `Prêmio: ${AWARD_LABELS[award.kind].title}`,
          xp: isBestPlayer ? bestPlayerXp : otherAwardXp,
          coins: isBestPlayer ? COINS_BEST_PLAYER : COINS_OTHER_POSITIVE_AWARD,
        });
      }
      const goals = confirmedGoals.get(submissionKey(match.id, playerId)) ?? 0;
      if (goals > 0) {
        gains.push({
          key: "goals",
          label: goals === 1 ? "1 gol confirmado" : `${goals} gols confirmados`,
          xp: goals * XP_PER_GOAL,
          coins: goals * (isBoostedRound ? COINS_PER_GOAL : PRE_BOOST_COINS_PER_GOAL),
        });
      }
      if (submissions.has(submissionKey(match.id, playerId))) {
        gains.push({ key: "submitted", label: "Enviou as suas notas", xp: XP_SUBMITTED, coins: COINS_SUBMITTED });
      }
      gains.push({ key: "played", label: "Jogou a rodada", xp: 0, coins: match.date < LOGIN_LAUNCH_DATE ? LEGACY_COINS_PLAYED : isBoostedRound ? COINS_PLAYED : PRE_BOOST_COINS_PLAYED });
      if (previousOvr !== null && ovr !== null && ovr > previousOvr) {
        gains.push({
          key: "ovr",
          label: "OVR subiu",
          detail: `${Math.round(previousOvr)} → ${Math.round(ovr)}`,
          xp: 0,
          coins: COINS_OVR_UP,
        });
      }
    }
    // Time do Mês: vale o mesmo que o Melhor Jogador, mesmo sem ter jogado a última quinta.
    for (const award of playerAwards) {
      if (award.kind !== "jogador_do_mes" && award.kind !== "campeao_do_mes") continue;
      gains.unshift({ key: `award-${award.kind}`, label: `Prêmio: ${AWARD_LABELS[award.kind].title}`, xp: bestPlayerXp, coins: COINS_BEST_PLAYER });
    }
    const ovrBefore = previousOvr;
    const careerBefore = previousCard;
    if (ovr !== null) previousOvr = ovr;
    previousCard = careerCard;
    yield { match, gains, ovrBefore, ovrAfter: ovr, careerBefore, careerAfter: careerCard, received,
      // Nota que o jogador vê (a mesma do histórico, com os gols da rodada); XP e moedas usam `getRoundScore` acima.
      score: computeRoundOvr(received, confirmedGoals.get(submissionKey(match.id, playerId)) ?? 0, penalty),
      ratings: received.length,
      penalty,
    };
  }
}

const sumGains = (gains: readonly RoundGain[]) => ({
  xp: gains.reduce((total, gain) => total + gain.xp, 0),
  coins: gains.reduce((total, gain) => total + gain.coins, 0),
});

export function computeProgression(input: ProgressionInput): Progression {
  let xp = 0;
  let coins = 0;
  for (const { gains } of walkRounds(input)) {
    const round = sumGains(gains);
    xp += round.xp;
    coins += round.coins;
  }

  const progress = getLevelProgress(xp);
  return { ...progress, xp, coinsEarned: WELCOME_BONUS_COINS + coins + progress.level * COINS_PER_LEVEL };
}

export type RoundRewards = {
  gains: RoundGain[];
  /** XP e CanchaCoins da rodada (as moedas já com o bônus de nível). */
  xp: number;
  coins: number;
  before: LevelProgress;
  after: LevelProgress;
  /** CanchaCoins do bônus por nível que a rodada fez subir. */
  levelUpCoins: number;
  /** Nota recebida na rodada (0–99, ex.: 7,8 → 78) e de quantas avaliações; `null` sem notas. */
  score: number | null;
  ratings: number;
  /** OVR antes e depois da rodada (0–99); `null` enquanto não tinha notas. */
  ovrBefore: number | null;
  ovrAfter: number | null;
  /** Desconto na nota da rodada por não ter enviado as notas (`MISSED_RATINGS_PENALTY`; 0 sem punição). */
  penalty: number;
  /** A "fusão" da tela: sua carta antes, a carta da rodada (com os gols) e a carta depois; `null` sem notas na posição. */
  fusion: RoundFusion | null;
};

/** Dados da animação de fusão do fim da rodada. */
export type RoundFusion = {
  before: CareerCard | null;
  round: RoundCard;
  /** A carta da rodada sem os gols (para contar o Ataque subindo); só jogador de linha. */
  roundWithoutGoals: RoundCard | null;
  after: CareerCard;
  goals: number;
  /** Pontos de Ataque que os gols somaram na rodada (0 no goleiro). */
  attackBonus: number;
};

function buildFusion(
  received: readonly Evaluation[],
  before: CareerCard | null,
  after: CareerCard,
  goals: number,
  penalty: number,
): RoundFusion | null {
  // Só as notas na posição do cadastro entram na carta (quem jogou fora da posição não tem fusão).
  const onPosition = received.filter(isOvrEvaluation);
  const round = computeRoundCard(onPosition, goals, penalty);
  if (!round || after.ovr === null) return null;
  const roundWithoutGoals = goals > 0 ? computeRoundCard(onPosition, 0, penalty) : null;
  const attackBonus = roundWithoutGoals ? Math.max(0, (round.attributes.chu ?? 0) - (roundWithoutGoals.attributes.chu ?? 0)) : 0;
  return { before, round, roundWithoutGoals, after, goals, attackBonus };
}

/** O que uma rodada fechada deu ao jogador; `null` se ela não deu nada (ou não está fechada). */
export function computeRoundRewards(input: ProgressionInput & { matchId: string }): RoundRewards | null {
  let xpBefore = 0;
  for (const { match, gains, ovrBefore, ovrAfter, score, ratings, penalty, careerBefore, careerAfter, received } of walkRounds(input)) {
    const round = sumGains(gains);
    if (match.id !== input.matchId) {
      xpBefore += round.xp;
      continue;
    }
    if (gains.length === 0) return null;
    const before = getLevelProgress(xpBefore);
    const after = getLevelProgress(xpBefore + round.xp);
    const levelUpCoins = (after.level - before.level) * COINS_PER_LEVEL;
    return {
      gains,
      xp: round.xp,
      coins: round.coins + levelUpCoins,
      before,
      after,
      levelUpCoins,
      score,
      ratings,
      ovrBefore,
      ovrAfter,
      penalty,
      fusion: buildFusion(received, careerBefore, careerAfter, input.confirmedGoals.get(submissionKey(match.id, input.playerId)) ?? 0, penalty),
    };
  }
  return null;
}
