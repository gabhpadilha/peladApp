import { z } from "zod";
import { GOALS_MAX } from "@/lib/goal-rules";
import { SCORE_MAX, SCORE_MIN } from "@/lib/ovr";
import { VOTE_AWARD_KINDS, type VoteAwardKind } from "@/types/award";
import { GOALKEEPER_ATTRIBUTES, OUTFIELD_ATTRIBUTES } from "@/types/player";

const scoreSchema = z.int().min(SCORE_MIN).max(SCORE_MAX);

const outfieldScoresSchema = z.object(
  Object.fromEntries(OUTFIELD_ATTRIBUTES.map((key) => [key, scoreSchema])) as Record<
    (typeof OUTFIELD_ATTRIBUTES)[number],
    typeof scoreSchema
  >,
);

const goalkeeperScoresSchema = z.object(
  Object.fromEntries(GOALKEEPER_ATTRIBUTES.map((key) => [key, scoreSchema])) as Record<
    (typeof GOALKEEPER_ATTRIBUTES)[number],
    typeof scoreSchema
  >,
);

/** Notas de um jogador: os 6 atributos de linha OU os 6 de goleiro. */
export const playerEvaluationSchema = z.discriminatedUnion("role", [
  z.object({ playerId: z.uuid(), role: z.literal("outfield"), scores: outfieldScoresSchema }),
  z.object({ playerId: z.uuid(), role: z.literal("goalkeeper"), scores: goalkeeperScoresSchema }),
]);

/** Um voto (opcional) por prêmio: id do jogador indicado. */
export const roundVotesSchema = z.object(
  Object.fromEntries(VOTE_AWARD_KINDS.map((kind) => [kind, z.uuid().optional()])) as Record<
    VoteAwardKind,
    z.ZodOptional<z.ZodUUID>
  >,
);

export const submitEvaluationsSchema = z.object({
  matchId: z.uuid(),
  votes: roundVotesSchema,
  /** Os próprios gols na rodada, enviados junto com as notas (obrigatório para quem ainda não informou). */
  goals: z.int().min(0).max(GOALS_MAX).optional(),
  evaluations: z
    .array(playerEvaluationSchema)
    .refine(
      (evaluations) => new Set(evaluations.map((evaluation) => evaluation.playerId)).size === evaluations.length,
      "Jogador avaliado duas vezes.",
    ),
  /**
   * Votação rápida: uma nota geral (1 a 10) por colega, no lugar de `evaluations`. O servidor espalha pelas 3
   * estatísticas seguindo a carta de cada um (`spreadQuickScore`).
   */
  quickScores: z
    .array(z.object({ playerId: z.uuid(), score: scoreSchema }))
    .optional()
    .refine(
      (scores) => scores === undefined || new Set(scores.map((score) => score.playerId)).size === scores.length,
      "Jogador avaliado duas vezes.",
    ),
}).refine((input) => input.evaluations.length > 0 || (input.quickScores?.length ?? 0) > 0, "Avalie pelo menos um jogador.");

export type PlayerEvaluationInput = z.infer<typeof playerEvaluationSchema>;
export type QuickScoreInput = { playerId: string; score: number };
export type RoundVotesInput = z.infer<typeof roundVotesSchema>;
export type SubmitEvaluationsInput = z.infer<typeof submitEvaluationsSchema>;
