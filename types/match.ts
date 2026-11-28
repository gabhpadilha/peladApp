import type { PlayerAttribute } from "@/types/player";

/**
 * `open`: notas ainda chegando; não entram no OVR.
 * `closed`: rodada fechada; as notas contam no OVR.
 */
export type MatchStatus = "open" | "closed";

/** Rodada. Sem placar: os times revezam e o resultado fica no WhatsApp. */
export type Match = {
  id: string;
  round: number;
  /** Data do jogo, `AAAA-MM-DD`. */
  date: string;
  status: MatchStatus;
  /** Ids de membro (`group_members.id`) de quem jogou. */
  presentPlayerIds: string[];
  /** Quem jogou e não enviou as notas até a rodada fechar: leva -2 na nota da rodada (`MISSED_RATINGS_PENALTY`). */
  missedRatingIds: string[];
};

/** Nota inteira de 1 a 10 dada a um atributo. */
export type Score = number;

/**
 * Notas que um jogador deu a outro numa partida. `evaluatorId` só vem
 * preenchido nas notas que o próprio usuário deu (as demais são anônimas).
 */
export type Evaluation = {
  id: string;
  matchId: string;
  evaluatorId: string;
  playerId: string;
  scores: Partial<Record<PlayerAttribute, Score>>;
  /**
   * O avaliado jogou fora da posição do cadastro nessa rodada ("Jogou no gol"):
   * a nota vale para a nota da rodada e os prêmios, nunca para o OVR.
   */
  offPosition?: boolean;
};

/** Só as notas que contam no OVR e nos atributos da carta (na posição do cadastro). */
export function isOvrEvaluation(evaluation: Evaluation): boolean {
  return !evaluation.offPosition;
}
