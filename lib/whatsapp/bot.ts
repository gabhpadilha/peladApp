import "server-only";
import { formatWeekdayDate } from "@/lib/format-date";
import { spreadQuickScore } from "@/lib/quick-rating";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/types/database";
import { GOALKEEPER_ATTRIBUTES, OUTFIELD_ATTRIBUTES, type Player, type PlayerAttribute } from "@/types/player";
import { sendWhatsApp, type OutgoingMessage } from "./client";

/**
 * O roteiro do bot de votação (2026-11-28, decisão do dono do app: só gols e uma nota geral por colega; o Gol da Rodada
 * fica no app). A votação inteira custa 4 mensagens do bot: gols, notas (todas numa mensagem), confirmação e "enviado".
 * Travas de custo: só responde número ligado a uma conta e com rodada para votar; fora disso, um aviso por dia e
 * silêncio; resposta errada é repetida no máximo 2 vezes; no máximo `SESSION_MESSAGE_CAP` mensagens por conversa; e
 * o teto do mês em `sendWhatsApp`. Mensagens que o jogador manda não custam nada.
 */

const SESSION_MESSAGE_CAP = 8;
const MAX_ATTEMPTS = 2;
const MUTE_HOURS = 12;
const APP_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.canchaclub.com.br").replace(/\/$/, "");

type Admin = ReturnType<typeof createAdminClient>;
type Session = {
  phone: string;
  match_id: string;
  member_id: string;
  step: string;
  goals: number | null;
  target_ids: string[];
  scores: number[];
  attempts: number;
  redo_used: boolean;
  bot_messages: number;
  muted_until: string | null;
};
type Target = { id: string; nickname: string; role: "outfield" | "goalkeeper"; registeredGoalkeeper: boolean };

export type IncomingMessage = { id: string; phone: string; text: string; buttonId: string | null };

/** Trata uma mensagem recebida. Nunca lança: o erro vai para o log e o bot fica quieto. */
export async function handleIncoming(message: IncomingMessage): Promise<void> {
  try {
    const admin = createAdminClient();
    // A Meta pode reenviar a mesma mensagem: cada id só é tratado uma vez.
    if (!(await markOnce(admin, message.phone, `msg:${message.id}`))) return;

    const text = message.text.trim();
    const code = /^cancha\s*(\d{6})$/i.exec(text);
    if (code) return await linkPhone(admin, message.phone, code[1]);

    const { data: link } = await admin.from("whatsapp_links").select("user_id").eq("phone", message.phone).maybeSingle();
    if (!link) {
      return await noticeOnce(admin, message.phone, "unlinked", "Esse número não está ligado a uma conta do Cancha Club. No app, vá em Eu → WhatsApp e toque em «Ligar meu WhatsApp».");
    }

    let session = await loadSession(admin, message.phone);
    if (session?.muted_until && new Date(session.muted_until) > new Date()) return;
    if (session && !(await isStillPending(admin, session.match_id, session.member_id))) {
      await admin.from("whatsapp_sessions").delete().eq("phone", message.phone);
      session = null;
    }
    if (!session) {
      const pending = await findPendingRound(admin, link.user_id);
      if (!pending) {
        return await noticeOnce(admin, message.phone, "nothing", "Você não tem rodada para votar agora. Quando tiver, é só mandar uma mensagem aqui.");
      }
      const { error } = await admin.from("whatsapp_sessions").insert({
        phone: message.phone,
        match_id: pending.matchId,
        member_id: pending.memberId,
        step: "goals",
      });
      if (error) throw error;
      session = await loadSession(admin, message.phone);
      if (!session) return;
      return await askGoals(admin, session);
    }

    if (session.step === "goals") return await onGoals(admin, session, text);
    if (session.step === "notes") return await onNotes(admin, session, text);
    return await onConfirm(admin, session, text, message.buttonId);
  } catch (error) {
    console.error("whatsapp bot", error);
  }
}

async function onGoals(admin: Admin, session: Session, text: string) {
  const goals = /^\d{1,2}$/.test(text) ? Number(text) : Number.NaN;
  if (!(goals >= 0 && goals <= 15)) return await retry(admin, session, () => goalsMessage(admin, session, "Não entendi. "));
  const targets = await loadTargets(admin, session.match_id, session.member_id);
  await updateSession(admin, session, { step: "notes", goals, target_ids: targets.map((target) => target.id), attempts: 0 });
  await say(admin, session, notesMessage(targets));
}

async function onNotes(admin: Admin, session: Session, text: string) {
  const targets = await loadTargets(admin, session.match_id, session.member_id);
  const sameList = targets.length === session.target_ids.length && targets.every((target, index) => target.id === session.target_ids[index]);
  if (!sameList) {
    await updateSession(admin, session, { target_ids: targets.map((target) => target.id), attempts: 0 });
    return await say(admin, session, notesMessage(targets, "A lista da rodada mudou. Vamos de novo:\n\n"));
  }
  const numbers = (text.match(/\d+/g) ?? []).map(Number);
  const valid = numbers.length === targets.length && numbers.every((value) => value >= 1 && value <= 10);
  if (!valid) {
    return await retry(admin, session, () =>
      notesMessage(targets, `Preciso de ${targets.length} notas de 1 a 10, na ordem da lista.\n\n`),
    );
  }
  await updateSession(admin, session, { step: "confirm", scores: numbers, attempts: 0 });
  const summary = targets.map((target, index) => `${target.nickname} ${numbers[index]}`).join(" · ");
  await say(admin, session, {
    type: "buttons",
    body: `Confere:\nGols: ${session.goals ?? 0}\n\n${summary}`,
    buttons: [
      { id: "confirm", title: "Confirmar" },
      ...(session.redo_used ? [] : [{ id: "redo", title: "Refazer" }]),
    ],
  });
}

async function onConfirm(admin: Admin, session: Session, text: string, buttonId: string | null) {
  const answer = (buttonId ?? text).toLowerCase();
  if (/^(confirm|confirmar|confirmo|sim|s|ok)$/.test(answer)) return await submit(admin, session);
  if (/^(redo|refazer)$/.test(answer) && !session.redo_used) {
    await updateSession(admin, session, { step: "goals", redo_used: true, attempts: 0, goals: null, scores: [] });
    return await say(admin, session, await goalsMessage(admin, session, ""));
  }
  return await retry(admin, session, () => ({ type: "text", body: "Responda «sim» para enviar as notas." }));
}

async function submit(admin: Admin, session: Session) {
  const targets = await loadTargets(admin, session.match_id, session.member_id);
  const sameList = targets.length === session.target_ids.length && targets.every((target, index) => target.id === session.target_ids[index]);
  if (!sameList) {
    await updateSession(admin, session, { step: "notes", target_ids: targets.map((target) => target.id), attempts: 0 });
    return await say(admin, session, notesMessage(targets, "A lista da rodada mudou. Vamos de novo:\n\n"));
  }
  const { data: styles, error: stylesError } = await admin.rpc("bot_card_styles", { target_match: session.match_id });
  if (stylesError) throw stylesError;
  const styleById = new Map(styles.map((style) => [style.member_id, style]));
  const scores = targets.map((target, index) => {
    const style = styleById.get(target.id);
    const keys = target.registeredGoalkeeper ? GOALKEEPER_ATTRIBUTES : OUTFIELD_ATTRIBUTES;
    const attributes: Partial<Record<PlayerAttribute, number | null>> = {};
    for (const key of keys) {
      const value = style?.[key];
      // `numeric` do Postgres pode chegar como texto: converte e confere.
      const parsed = value === null || value === undefined ? Number.NaN : Number(value);
      attributes[key] = Number.isFinite(parsed) ? Math.round(parsed) : null;
    }
    const spread = spreadQuickScore(session.scores[index], target.role, {
      role: target.registeredGoalkeeper ? "goalkeeper" : "outfield",
      attributes: attributes as Player["attributes"],
    });
    return { player_id: target.id, ...spread };
  });
  const { error } = await admin.rpc("whatsapp_submit", {
    target_match: session.match_id,
    voter: session.member_id,
    goal_count: session.goals ?? 0,
    scores: scores as unknown as Json,
  });
  if (error) {
    console.error("whatsapp submit", error);
    await say(admin, session, { type: "text", body: `Não deu para enviar por aqui. Vote pelo app: ${APP_URL}/avaliar/${session.match_id}` });
    await admin.from("whatsapp_sessions").delete().eq("phone", session.phone);
    return;
  }
  await say(admin, session, {
    type: "text",
    body: `Notas enviadas! ✅ Elas contam quando o organizador fechar a rodada. O voto no Gol da Rodada fica no app: ${APP_URL}/rodadas/${session.match_id}`,
  });
  await admin.from("whatsapp_sessions").delete().eq("phone", session.phone);
}

/** Resposta errada: repete no máximo `MAX_ATTEMPTS` vezes; depois manda o link do app e fica quieto por um tempo. */
async function retry(admin: Admin, session: Session, build: () => OutgoingMessage | Promise<OutgoingMessage>) {
  if (session.attempts >= MAX_ATTEMPTS) {
    const mutedUntil = new Date(Date.now() + MUTE_HOURS * 3600 * 1000).toISOString();
    await updateSession(admin, session, { muted_until: mutedUntil, attempts: 0 });
    return await say(admin, session, { type: "text", body: `Vamos pelo app, então: ${APP_URL}/avaliar/${session.match_id}` });
  }
  await updateSession(admin, session, { attempts: session.attempts + 1 });
  await say(admin, session, await build());
}

async function askGoals(admin: Admin, session: Session) {
  await say(admin, session, await goalsMessage(admin, session, ""));
}

async function goalsMessage(admin: Admin, session: Session, prefix: string): Promise<OutgoingMessage> {
  const { data: match } = await admin.from("matches").select("round, played_on").eq("id", session.match_id).single();
  const when = match ? `*Rodada ${match.round}* · ${formatWeekdayDate(match.played_on)}\n` : "";
  return { type: "text", body: `${prefix}${when}Quantos gols você fez? Responda só o número (0 a 15).` };
}

function notesMessage(targets: Target[], prefix = ""): OutgoingMessage {
  const list = targets.map((target, index) => `${index + 1}. ${target.nickname}`).join("\n");
  const example = targets.map((_, index) => [7, 8, 6, 9, 5][index % 5]).join(" ");
  return {
    type: "text",
    body: `${prefix}Agora uma nota de 1 a 10 para cada um, na ordem:\n\n${list}\n\nResponda só os números, separados por espaço. Ex.: ${example}`,
  };
}

/** Manda uma mensagem da conversa, respeitando o teto por conversa. */
async function say(admin: Admin, session: Session, message: OutgoingMessage) {
  if (session.bot_messages >= SESSION_MESSAGE_CAP) return;
  if (await sendWhatsApp(session.phone, message)) {
    session.bot_messages += 1;
    await admin.from("whatsapp_sessions").update({ bot_messages: session.bot_messages }).eq("phone", session.phone);
  }
}

async function updateSession(admin: Admin, session: Session, changes: Partial<Session>) {
  Object.assign(session, changes);
  const { error } = await admin
    .from("whatsapp_sessions")
    .update({ ...changes, updated_at: new Date().toISOString() })
    .eq("phone", session.phone);
  if (error) throw error;
}

async function loadSession(admin: Admin, phone: string): Promise<Session | null> {
  const { data, error } = await admin.from("whatsapp_sessions").select("*").eq("phone", phone).maybeSingle();
  if (error) throw error;
  return data;
}

/** Grava (telefone, dia, tipo) uma vez; devolve verdadeiro só na primeira vez do dia. */
async function markOnce(admin: Admin, phone: string, kind: string): Promise<boolean> {
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const { error } = await admin.from("whatsapp_notices").insert({ phone, day, kind });
  return !error;
}

/** Aviso fora da votação: no máximo um por dia de cada tipo; depois, silêncio. */
async function noticeOnce(admin: Admin, phone: string, kind: string, body: string) {
  if (await markOnce(admin, phone, kind)) await sendWhatsApp(phone, { type: "text", body });
}

async function linkPhone(admin: Admin, phone: string, code: string) {
  const { data: row } = await admin
    .from("whatsapp_link_codes")
    .select("user_id")
    .eq("code", code)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (!row) {
    return await noticeOnce(admin, phone, "bad-code", "Esse código não vale mais. No app, em Eu → WhatsApp, gere um novo.");
  }
  await admin.from("whatsapp_links").delete().or(`phone.eq.${phone},user_id.eq.${row.user_id}`);
  const { error } = await admin.from("whatsapp_links").insert({ user_id: row.user_id, phone });
  if (error) throw error;
  await admin.from("whatsapp_link_codes").delete().eq("user_id", row.user_id);
  const { data: member } = await admin.from("group_members").select("nickname").eq("user_id", row.user_id).limit(1).maybeSingle();
  await sendWhatsApp(phone, {
    type: "text",
    body: `Pronto${member ? `, ${member.nickname}` : ""}! Seu WhatsApp está ligado ao Cancha Club. Quando tiver rodada para votar, é só mandar uma mensagem aqui.`,
  });
}

/** A rodada aberta mais antiga em que a pessoa jogou e ainda não deu nota para todos. */
async function findPendingRound(admin: Admin, userId: string): Promise<{ matchId: string; memberId: string } | null> {
  const { data: members, error } = await admin.from("group_members").select("id").eq("user_id", userId).is("deactivated_at", null);
  if (error) throw error;
  if (members.length === 0) return null;
  const { data: rows, error: attendanceError } = await admin
    .from("match_attendance")
    .select("match_id, member_id, matches!inner(status, played_on)")
    .in("member_id", members.map((member) => member.id))
    .eq("matches.status", "open");
  if (attendanceError) throw attendanceError;
  const ordered = rows.toSorted((a, b) => a.matches.played_on.localeCompare(b.matches.played_on));
  for (const row of ordered) {
    if (await isStillPending(admin, row.match_id, row.member_id)) return { matchId: row.match_id, memberId: row.member_id };
  }
  return null;
}

async function isStillPending(admin: Admin, matchId: string, memberId: string): Promise<boolean> {
  const [{ data: match }, { count: present }, { count: given }] = await Promise.all([
    admin.from("matches").select("status").eq("id", matchId).maybeSingle(),
    admin.from("match_attendance").select("member_id", { count: "exact", head: true }).eq("match_id", matchId),
    admin.from("evaluations").select("id", { count: "exact", head: true }).eq("match_id", matchId).eq("evaluator_id", memberId),
  ]);
  return match?.status === "open" && (given ?? 0) < (present ?? 0) - 1;
}

/** Quem falta receber a nota do eleitor, time a time (titulares antes dos reservas) e por apelido, como no app. */
async function loadTargets(admin: Admin, matchId: string, memberId: string): Promise<Target[]> {
  const [{ data: attendance, error }, { data: given, error: givenError }] = await Promise.all([
    admin
      .from("match_attendance")
      .select("member_id, team, reserve, plays_in_goal, group_members!inner(nickname, position)")
      .eq("match_id", matchId),
    admin.from("evaluations").select("player_id").eq("match_id", matchId).eq("evaluator_id", memberId),
  ]);
  if (error) throw error;
  if (givenError) throw givenError;
  const rated = new Set(given.map((row) => row.player_id));
  return attendance
    .filter((row) => row.member_id !== memberId && !rated.has(row.member_id))
    .toSorted(
      (a, b) =>
        a.team - b.team ||
        Number(a.reserve) - Number(b.reserve) ||
        a.group_members.nickname.localeCompare(b.group_members.nickname, "pt-BR"),
    )
    .map((row) => {
      const registeredGoalkeeper = row.group_members.position === "GOL";
      const role: Target["role"] = row.plays_in_goal === null ? (registeredGoalkeeper ? "goalkeeper" : "outfield") : row.plays_in_goal ? "goalkeeper" : "outfield";
      return { id: row.member_id, nickname: row.group_members.nickname, role, registeredGoalkeeper };
    });
}
