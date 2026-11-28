// Bot do WhatsApp (migration 20261123120000): envio dos gols e notas pelo servidor, teto do mês e estilo da carta.
import { world, check, results } from "./lib.mjs";
const W = await world();
const { db } = W;
const ok = (s, name, fn) => fn.then(() => check(s, name, true)).catch((e) => check(s, name, false, e.message));
const ko = (s, name, fn) => fn.then(() => check(s, name, false, "ACEITOU")).catch((e) => check(s, name, true, e.message));

const w = await W.scenario("WA", { count: 5, date: "2026-12-03" });
const scoresFor = (voter, value = 7) =>
  JSON.stringify(w.present.filter((id) => id !== w.ids[voter]).map((id) => {
    const gk = id === w.ids[1];
    return gk ? { player_id: id, ref: value, ela: value, pos: value, sai: value, rep: value, pes: value }
      : { player_id: id, vel: value, chu: value, pas: value, dri: value, def: value, fis: value };
  }));
const submit = (voter, goals, scores) => db.query("select public.whatsapp_submit($1,$2,$3,$4::jsonb)", [w.match, w.ids[voter], goals, scores]);

const S = "whatsapp";
await ko(S, "notas incompletas são recusadas", submit(2, 1, JSON.stringify(JSON.parse(scoresFor(2)).slice(1))));
check(S, "recusa desfaz tudo (sem gols gravados)", (await db.query("select count(*)::int c from public.match_goals where match_id=$1", [w.match])).rows[0].c === 0);
await ok(S, "envio completo entra", submit(2, 2, scoresFor(2)));
check(S, "gols gravados", (await db.query("select goals from public.match_goals where match_id=$1 and member_id=$2", [w.match, w.ids[2]])).rows[0]?.goals === 2);
await ko(S, "mandar de novo é recusado (nota duplicada)", submit(2, 2, scoresFor(2)));
await db.query("update public.group_members set deactivated_at = now() where id = $1", [w.ids[3]]);
await ko(S, "desativado não vota", submit(3, 0, scoresFor(3)));

// Teto do mês
const reserve = async (cap) => (await db.query("select public.whatsapp_reserve_message($1) as ok", [cap])).rows[0].ok;
check(S, "reserva abaixo do teto", (await reserve(2)) === true && (await reserve(2)) === true);
check(S, "no teto, recusa", (await reserve(2)) === false);

// Estilo da carta
const styles = (await db.query("select * from public.bot_card_styles($1)", [w.match])).rows;
check(S, "estilo para cada presente", styles.length === 5);
check(S, "sem rodada fechada, estilo vazio", styles.every((r) => r.vel === null && r.ref === null));

// Estilo com rodada fechada: a média das notas de cada um aparece na escala da carta
const w2 = await W.scenario("WB", { count: 6, date: "2026-12-10" });
for (let i = 0; i < 6; i++) await W.rateAll(w2, i, 8);
await W.close(w2, 0);
const w3 = await W.attempt(w2.users[0], "select public.create_match($1,'2026-12-17',$2::uuid[],$3::smallint[],$4::boolean[]) as id", [w2.group, w2.ids, w2.ids.map((_, i) => (i % 2) + 1), w2.ids.map(() => false)]);
check(S, "segunda rodada criada", w3.ok, w3.error);
if (w3.ok) {
  const st = (await db.query("select * from public.bot_card_styles($1)", [w3.rows[0].id])).rows;
  const fix = st.find((r) => r.member_id === w2.ids[2]);
  check(S, "estilo com rodada fechada vem na escala 0-99 (nota 8 = 80)", Number(fix?.vel) === 80, JSON.stringify(fix));
}

// Nenhuma tabela aberta para o jogador
const read = await W.attempt(w.users[2], "select * from public.whatsapp_sessions");
check(S, "jogador não lê as conversas do bot", !read.ok || read.rows.length === 0);
const call = await W.attempt(w.users[2], "select public.whatsapp_submit($1,$2,0,'[]'::jsonb)", [w.match, w.ids[2]]);
check(S, "jogador não chama o envio do bot", !call.ok, call.error);

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificações OK`);
process.exit(failed.length ? 1 : 0);
