// Punição para quem joga e não envia as notas (migration 20261121120000): -2 na nota da rodada, perdão do organizador.
import { world, check, results } from "./lib.mjs";
const W = await world();
const { db } = W;
const fail = (s, name, r, code) => check(s, name, !r.ok && (!code || r.code === code), r.ok ? "ACEITOU (deveria recusar)" : `${r.code ?? ""} ${r.error}`);
const pass = (s, name, r) => check(s, name, r.ok, r.ok ? "" : `${r.code ?? ""} ${r.error}`);
const pardon = (w, who, target, yes = true) => W.attempt(w.users[who], "select public.pardon_missed_ratings($1,$2,$3)", [w.match, w.ids[target], yes]);
const missed = async (w) => (await db.query("select member_id, missed_ratings from public.match_attendance where match_id=$1", [w.match])).rows;
const monthPoints = async (w) => new Map((await db.query("select member_id, points from public.month_ranking_points($1, $2::date)", [w.group, "2026-12-03"])).rows.map((r) => [r.member_id, r.points]));
const packTiers = async (w) => new Map((await db.query("select member_id, round_rank from public.pack_round_ranking($1)", [w.match])).rows.map((r) => [r.member_id, r.round_rank]));

// 1. Quem não envia leva -2
{
  const S = "1 punição";
  const w = await W.scenario("M1", { count: 7, date: "2026-12-03" });
  for (let i = 0; i < 6; i++) await W.rateAll(w, i, 7);
  pass(S, "fecha com 6 envios", await W.close(w, 0));
  const rows = await missed(w);
  check(S, "só quem não enviou fica marcado", rows.filter((r) => r.missed_ratings).map((r) => r.member_id).join() === w.ids[6], JSON.stringify(rows));
  const pts = await monthPoints(w);
  check(S, "ranking do mês: quem não enviou fica com 68 (70 - 2, sem prêmio que pontue)", pts.get(w.ids[6]) === 68, JSON.stringify([...pts]));
  const ranks = await packTiers(w);
  check(S, "pacote: quem não enviou fica em último", ranks.get(w.ids[6]) === 7, JSON.stringify([...ranks]));
  const murcha = await W.awards(w, "bola_murcha");
  check(S, "Bola Murcha é de quem não enviou (nota menor)", murcha.length === 1 && murcha[0].member_id === w.ids[6], JSON.stringify(murcha));
  const craque = await W.awards(w, "craque");
  check(S, "quem não enviou não empata no Melhor Jogador", !craque.some((a) => a.member_id === w.ids[6]) && craque.length > 0);
}
// 2. Perdão
{
  const S = "2 perdão";
  const w = await W.scenario("M2", { count: 7, date: "2026-12-03" });
  for (let i = 0; i < 5; i++) await W.rateAll(w, i, 7);
  const missing = await W.attempt(w.users[0], "select member_id, pardoned from public.get_missing_raters($1)", [w.match]);
  check(S, "organizador vê quem falta votar (2)", missing.ok && missing.rows.length === 2, JSON.stringify(missing));
  fail(S, "jogador comum não vê quem falta", await W.attempt(w.users[3], "select * from public.get_missing_raters($1)", [w.match]), "42501");
  fail(S, "jogador comum não perdoa", await pardon(w, 3, 6), "42501");
  fail(S, "organizador não perdoa a si mesmo", await pardon(w, 0, 0));
  pass(S, "organizador perdoa", await pardon(w, 0, 6));
  pass(S, "e desfaz", await pardon(w, 0, 6, false));
  pass(S, "e perdoa de novo", await pardon(w, 0, 6));
  const after = await W.attempt(w.users[0], "select member_id, pardoned from public.get_missing_raters($1)", [w.match]);
  check(S, "perdão aparece na lista", after.rows.some((r) => r.member_id === w.ids[6] && r.pardoned));
  await W.rateAll(w, 5, 7);
  await W.close(w, 0);
  check(S, "perdoado não fica marcado", (await missed(w)).every((r) => !r.missed_ratings));
  const pts = await monthPoints(w);
  check(S, "perdoado fica com os mesmos pontos dos outros (empate no Melhor Jogador)", pts.get(w.ids[6]) === pts.get(w.ids[2]), JSON.stringify([...pts]));
  fail(S, "rodada fechada não aceita perdão", await pardon(w, 0, 5));
}
// 3. Rodada antes do corte
{
  const S = "3 antes do corte";
  const w = await W.scenario("M3", { count: 7, date: "2026-11-26" });
  for (let i = 0; i < 6; i++) await W.rateAll(w, i, 7);
  await W.close(w, 0);
  check(S, "rodada de 26/11 não pune ninguém", (await missed(w)).every((r) => !r.missed_ratings));
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificações OK`);
process.exit(failed.length ? 1 : 0);
