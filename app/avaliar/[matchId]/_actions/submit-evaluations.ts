"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { VOTE_AWARD_KINDS, canReceiveVote } from "@/types/award";
import type { TablesInsert } from "@/types/database";
import { hasEqualPairs, usesThreeStats } from "@/lib/rating-stats";
import { getRatingSession } from "../_data-access/get-rating-session";
import { spreadQuickScore } from "@/lib/quick-rating";
import { submitEvaluationsSchema, type PlayerEvaluationInput, type SubmitEvaluationsInput } from "../_schemas/evaluation-schema";

const UNIQUE_VIOLATION = "23505";

export type SubmitEvaluationsResult =
  | { success: true; ratedCount: number; voteCount: number }
  | { success: false; message: string };

/**
 * Envia os próprios gols (se ainda não informou), as notas e o voto no Gol da Rodada (VOTE_AWARD_KINDS) que o jogador
 * logado deu na rodada. Tudo é conferido de novo aqui (rodada aberta, presença,
 * nota para todos, papel de cada avaliado); o banco ainda garante notas 1–10, sem
 * autoavaliação e só entre presentes.
 */
export async function submitEvaluations(input: SubmitEvaluationsInput): Promise<SubmitEvaluationsResult> {
  const membership = await requireActiveMembership(`/avaliar/${input.matchId}`);

  const validation = submitEvaluationsSchema.safeParse(input);
  if (!validation.success) {
    const [firstIssue] = z.flattenError(validation.error).formErrors;
    return { success: false, message: firstIssue ?? "Alguma nota ficou fora do lugar. Volte à revisão e confira todas." };
  }
  const { matchId, votes, goals, quickScores } = validation.data;

  const session = await getRatingSession(matchId);
  if (session.status === "submitted") {
    return { success: false, message: "Você já enviou as notas dessa rodada." };
  }
  if (session.status !== "open") {
    return { success: false, message: "Essa rodada não está aceitando notas." };
  }
  // Os gols vão junto com as notas: quem ainda não informou precisa mandar os seus (0 também vale).
  const hasReportedGoals = session.memberId in session.goals.byMember;
  if (!hasReportedGoals && goals === undefined) {
    return { success: false, message: "Informe quantos gols você fez (0 também vale) antes de enviar." };
  }

  // Votação rápida: a nota geral de cada colega vira as 3 estatísticas no estilo da carta dele (só nas rodadas de 3 notas).
  if (quickScores && quickScores.length > 0 && !usesThreeStats(session.match.date)) {
    return { success: false, message: "Essa rodada usa a votação completa. Recarregue a tela." };
  }
  const targetById = new Map(session.targets.map((target) => [target.player.id, target]));
  const evaluations =
    quickScores && quickScores.length > 0
      ? quickScores.flatMap(({ playerId, score }) => {
          const target = targetById.get(playerId);
          if (!target) return [];
          return [{ playerId, role: target.role, scores: spreadQuickScore(score, target.role, target.player) } as PlayerEvaluationInput];
        })
      : validation.data.evaluations;

  // Envio só completo: nota para todos os outros presentes (o banco só fecha a
  // rodada com envios completos).
  const ratedIds = new Set(evaluations.map((evaluation) => evaluation.playerId));
  if (session.targets.some((target) => !ratedIds.has(target.player.id))) {
    return { success: false, message: "Faltam notas. Dê nota para todos os outros que jogaram para enviar." };
  }

  // Papel da rodada (quem jogou no gol é avaliado como goleiro), não o do cadastro.
  const roleByTarget = new Map(session.targets.map((target) => [target.player.id, target.role]));

  const evaluationRows: TablesInsert<"evaluations">[] = [];
  for (const evaluation of evaluations) {
    // O papel vem do banco, não do navegador.
    if (roleByTarget.get(evaluation.playerId) !== evaluation.role) {
      return { success: false, message: "A lista da rodada mudou. Recarregue a tela e envie de novo." };
    }
    // Rodada de 3 notas: as duas notas de cada estatística são a mesma (o app grava o par igual).
    if (usesThreeStats(session.match.date) && !hasEqualPairs(evaluation.role, evaluation.scores)) {
      return { success: false, message: "Alguma nota ficou fora do lugar. Volte à revisão e confira todas." };
    }
    evaluationRows.push({
      match_id: matchId,
      evaluator_id: membership.memberId,
      player_id: evaluation.playerId,
      ...evaluation.scores,
    });
  }

  const voteRows: TablesInsert<"round_votes">[] = [];
  for (const kind of VOTE_AWARD_KINDS) {
    const nomineeId = votes[kind];
    if (!nomineeId) continue;
    // Só quem jogou e não é você (os alvos já excluem o próprio jogador).
    const nomineeRole = roleByTarget.get(nomineeId);
    if (!nomineeRole) {
      return { success: false, message: "A lista da rodada mudou. Recarregue a tela e envie de novo." };
    }
    // Melhor Goleiro só para goleiros; Drible, Atacante e Defensor só para a linha.
    if (!canReceiveVote(kind, nomineeRole)) {
      return { success: false, message: "Esse voto não vale para esse prêmio. Escolha outro jogador ou toque em Ninguém." };
    }
    voteRows.push({ match_id: matchId, voter_id: membership.memberId, kind, nominee_id: nomineeId });
  }

  const supabase = await createClient();

  // Gols primeiro (mesmo número de novo não muda nada no banco, então reenviar é seguro).
  if (goals !== undefined) {
    const { error: goalsError } = await supabase.rpc("report_goals", {
      target_match: matchId,
      target_member: membership.memberId,
      goal_count: goals,
    });
    if (goalsError) {
      console.error("submitEvaluations: report_goals", goalsError);
      return { success: false, message: "Não deu para salvar seus gols. Confira a conexão e toque em Enviar de novo." };
    }
  }

  // Votos primeiro e com upsert: se as notas falharem, reenviar não duplica votos.
  if (voteRows.length > 0) {
    const { error: voteError } = await supabase
      .from("round_votes")
      .upsert(voteRows, { onConflict: "match_id,voter_id,kind" });
    if (voteError) {
      return { success: false, message: "Não deu para salvar seus votos. Confira a conexão e toque em Enviar de novo." };
    }
  }

  // Uma única inserção: ou todas as notas entram, ou nenhuma.
  const { error } = await supabase.from("evaluations").insert(evaluationRows);
  if (error) {
    console.error("submitEvaluations", error);
    return {
      success: false,
      message:
        error.code === UNIQUE_VIOLATION
          ? "Você já enviou as notas dessa rodada."
          : "Não foi possível enviar as notas. Tente de novo.",
    };
  }

  revalidatePath("/", "layout");
  return { success: true, ratedCount: evaluationRows.length, voteCount: voteRows.length };
}
