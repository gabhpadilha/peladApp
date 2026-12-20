"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ArcadeKickResult } from "@/lib/arcade";
import { requireActiveMembership } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

const kindSchema = z.enum(["penalti", "falta"]);

export type StartRunResult = { success: true; runId: string; counts: boolean } | { success: false; message: string };

/** Começa uma run do Cancha Arcade. O banco fecha a que ficou aberta e diz se esta vale prêmio (3 por dia de cada tipo). */
export async function startArcadeRun(kind: string): Promise<StartRunResult> {
  const membership = await requireActiveMembership("/arcade");
  const parsed = kindSchema.safeParse(kind);
  if (!parsed.success) return { success: false, message: "Escolha pênalti ou falta." };
  const { data, error } = await (await createClient()).rpc("arcade_start_run", {
    target_group: membership.groupId,
    p_kind: parsed.data,
  });
  const row = data?.[0];
  if (error || !row) {
    console.error("startArcadeRun", error);
    return { success: false, message: "Não deu para começar agora. Confira a conexão e tente de novo." };
  }
  return { success: true, runId: row.run_id, counts: row.counts };
}

const kickSchema = z.object({
  runId: z.uuid(),
  seq: z.number().int().min(1).max(60),
  x: z.number().finite(),
  y: z.number().finite(),
  power: z.number().min(0).max(1),
  perfect: z.boolean(),
  miss: z.number().min(0).max(1),
  ballX: z.number().min(-20).max(20),
  curve: z.number().min(-1.5).max(1.5),
  claim: z.enum(["alvo", "fora", "trave", "barreira"]),
});

export type ArcadeKickInput = z.infer<typeof kickSchema>;
export type KickResult = { success: true; result: ArcadeKickResult } | { success: false; message: string };

const OUTCOMES = new Set<string>(["gol", "defesa", "fora", "trave", "barreira"]);

/**
 * Uma cobrança. O celular manda só a mira, a força, o "perfeito" (e o quanto errou a faixa) e o lado da bola; quem decide gol ou defesa, os pontos, as vidas e as moedas é o
 * banco (`arcade_kick`), para ninguém mexer no placar.
 */
export async function arcadeKick(input: ArcadeKickInput): Promise<KickResult> {
  await requireActiveMembership("/arcade");
  const parsed = kickSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Cobrança inválida. Volte ao Arcade e tente de novo." };
  const kick = parsed.data;
  const { data, error } = await (await createClient()).rpc("arcade_kick", {
    p_run: kick.runId,
    p_seq: kick.seq,
    p_x: kick.x,
    p_y: kick.y,
    p_power: kick.power,
    p_perfect: kick.perfect,
    p_curve: Math.max(-1, Math.min(1, kick.curve)),
    p_claim: kick.claim,
    p_miss: kick.miss,
    p_ball_x: kick.ballX,
  });
  const row = data?.[0];
  if (error || !row || !OUTCOMES.has(row.outcome)) {
    console.error("arcadeKick", error);
    return { success: false, message: "Não deu para falar com o servidor. Confira a conexão." };
  }
  if (row.ended) revalidatePath("/arcade");
  return { success: true, result: { ...row, outcome: row.outcome as ArcadeKickResult["outcome"] } };
}
