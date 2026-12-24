"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ArcadeKickResult } from "@/lib/arcade";
import { requireActiveMembership } from "@/lib/session";
import { createAdminClient, hasAdminEnv } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { cursorOf, HW, GH, planShot, powerOf } from "@/public/arcade/jogo/fisica.js";

const kindSchema = z.enum(["penalti", "falta"]);

export type StartRunResult =
  | { success: true; runId: string; counts: boolean; spot: number; barPhase: number }
  | { success: false; message: string };

const CONNECTION_ERROR = "Não deu para falar com o servidor. Confira a conexão.";

/** Começa uma run do Cancha Arcade. O banco fecha a que ficou aberta e diz se esta vale prêmio (1 por dia de cada tipo). */
export async function startArcadeRun(kind: string): Promise<StartRunResult> {
  const membership = await requireActiveMembership("/arcade");
  const parsed = kindSchema.safeParse(kind);
  if (!parsed.success) return { success: false, message: "Escolha pênalti ou falta." };
  if (!hasAdminEnv()) {
    console.error("startArcadeRun: falta a SUPABASE_SECRET_KEY (cliente admin indisponível).");
    return { success: false, message: "Algo falhou do nosso lado, não foi você. Tente de novo em instantes." };
  }
  const { data, error } = await (await createClient()).rpc("arcade_start_run", {
    target_group: membership.groupId,
    p_kind: parsed.data,
  });
  const row = data?.[0];
  if (error || !row) {
    console.error("startArcadeRun", error);
    return { success: false, message: "Não deu para começar agora. Confira a conexão e tente de novo." };
  }
  // O banco sorteou o local da primeira falta e onde o cursor do perfeito começa.
  const { data: setup, error: setupError } = await createAdminClient().rpc("arcade_run_setup", { p_run: row.run_id });
  const first = setup?.[0];
  if (setupError || !first) {
    console.error("startArcadeRun: setup", setupError);
    return { success: false, message: "Não deu para começar agora. Confira a conexão e tente de novo." };
  }
  return { success: true, runId: row.run_id, counts: row.counts, spot: first.next_spot, barPhase: first.next_bar };
}

const kickSchema = z.object({
  runId: z.uuid(),
  seq: z.number().int().min(1).max(60),
  // onde o jogador mirou com o gesto (metros na linha do gol) e a curva do gesto
  aimX: z.number().min(-HW - 3).max(HW + 3),
  aimY: z.number().min(0).max(GH + 3),
  cx: z.number().min(-1).max(1),
  cy: z.number().min(-1.2).max(1.2),
  // falta com a mira "Toque": o jogador escolheu onde bater na bola, sem folha seca automática
  manual: z.boolean().optional(),
  // segundos que cada barra correu até o toque
  tPow: z.number().min(0).max(120),
  tPerf: z.number().min(0).max(120),
});

export type ArcadeKickInput = z.infer<typeof kickSchema>;
export type ArcadeShot = Pick<
  ReturnType<typeof planShot>,
  "grade" | "m" | "vel" | "dip" | "knuck" | "yaw" | "pitch" | "spin"
>;
export type ArcadeKickOutcome = ArcadeKickResult & { next_spot: number; next_bar: number; shot: ArcadeShot };
export type KickResult = { success: true; result: ArcadeKickOutcome } | { success: false; message: string };

const OUTCOMES = new Set<string>(["gol", "defesa", "fora", "trave", "barreira"]);

/** Número da normal padrão (Box-Muller), para a pequena imprecisão de todo chute. */
function gaussian(): number {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}

/**
 * Uma cobrança. O celular manda só os toques: onde mirou, a curva do gesto e o tempo de cada barra. Aqui o servidor calcula a
 * força, a nota da barra (com o ponto de partida do cursor que o banco sorteou), o caminho da bola e a barreira com a mesma
 * física do jogo (`fisica.js`), e o banco (`arcade_kick`, só com a chave secreta) decide o goleiro, os pontos, as vidas e as
 * moedas. O celular recebe o chute pronto e só anima: ninguém manda "foi perfeito" nem "foi no ângulo".
 */
export async function arcadeKick(input: ArcadeKickInput): Promise<KickResult> {
  const membership = await requireActiveMembership("/arcade");
  const parsed = kickSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Essa cobrança não chegou. Volte ao Arcade e tente de novo." };
  if (!hasAdminEnv()) {
    console.error("arcadeKick: falta a SUPABASE_SECRET_KEY (cliente admin indisponível).");
    return { success: false, message: "Algo falhou do nosso lado, não foi você. Tente de novo em instantes." };
  }
  const kick = parsed.data;
  const admin = createAdminClient();

  const { data: setup, error: setupError } = await admin.rpc("arcade_run_setup", { p_run: kick.runId });
  const run = setup?.[0];
  if (setupError || !run || run.member_id !== membership.memberId || run.ended || (run.kind !== "penalti" && run.kind !== "falta")) {
    console.error("arcadeKick: run", setupError, run?.ended);
    return { success: false, message: CONNECTION_ERROR };
  }

  const power = powerOf(kick.tPow);
  const shot = planShot({
    mode: run.kind,
    spot: run.next_spot,
    aim: { x: kick.aimX, y: kick.aimY, cx: kick.cx, cy: kick.cy, manual: run.kind === "falta" && kick.manual === true },
    p: power,
    u: cursorOf(power, kick.tPerf, run.next_bar, run.kind),
    noise: [gaussian(), gaussian()],
  });

  const { data, error } = await admin.rpc("arcade_kick", {
    p_member: membership.memberId,
    p_run: kick.runId,
    p_seq: kick.seq,
    p_x: shot.x,
    p_y: shot.y,
    p_power: power,
    p_grade: shot.grade,
    p_curve: kick.cx,
    p_claim: shot.claim,
    p_t_pow: kick.tPow,
    p_t_perf: kick.tPerf,
    // quanto a bola leva até a linha: o goleiro do banco defende se chegar antes (fora do alvo não importa)
    p_t_ball: Math.min(3, Math.max(0.2, shot.t ?? 1)),
  });
  const row = data?.[0];
  if (error || !row || !OUTCOMES.has(row.outcome)) {
    console.error("arcadeKick", error);
    return { success: false, message: CONNECTION_ERROR };
  }
  if (row.ended) revalidatePath("/arcade");
  const { grade, m, vel, dip, knuck, yaw, pitch, spin } = shot;
  return {
    success: true,
    result: {
      ...row,
      outcome: row.outcome as ArcadeKickResult["outcome"],
      shot: { grade, m, vel, dip, knuck, yaw, pitch, spin },
    },
  };
}
