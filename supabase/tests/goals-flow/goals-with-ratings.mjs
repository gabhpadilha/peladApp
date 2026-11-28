// Gols junto com as notas (migration 20261120120000): as notas abrem na hora, ninguém espera ninguém.
import { world, check, results } from "./lib.mjs";
const W = await world();
const fail = (s, name, r, code) => check(s, name, !r.ok && (!code || r.code === code), r.ok ? "ACEITOU (deveria recusar)" : `${r.code ?? ""} ${r.error}`);
const pass = (s, name, r) => check(s, name, r.ok, r.ok ? "" : `${r.code ?? ""} ${r.error}`);

// 1. Notas abertas desde a criação
{
  const S = "1 notas abertas";
  const w = await W.scenario("T1", { count: 8 });
  check(S, "rodada nova já está com as notas abertas", (await W.ratingsOpen(w)) === true);
  pass(S, "nota entra sem ninguém ter informado gols", await W.rateAll(w, 1));
  pass(S, "quem já votou informa os gols depois", await W.report(w, 1, 1, 2));
  check(S, "gols gravados", (await W.state(w, 1)).goals === 2);
}
// 2. Correção pelo próprio jogador até fechar
{
  const S = "2 correção";
  const w = await W.scenario("T2", { count: 8 });
  await W.report(w, 3, 3, 2);
  for (const v of [0, 1, 2]) await W.confirm(w, v, 3, true);
  check(S, "3 sim confirmam", (await W.state(w, 3)).yes_count === 3);
  pass(S, "mesmo número de novo não muda nada", await W.report(w, 3, 3, 2));
  check(S, "confirmações intactas com o mesmo número", (await W.state(w, 3)).yes_count === 3);
  pass(S, "o próprio jogador corrige (2 → 3) com as notas abertas", await W.report(w, 3, 3, 3));
  const st = await W.state(w, 3);
  check(S, "corrigir zera as confirmações", st.goals === 3 && st.yes_count === 0 && st.no_count === 0, JSON.stringify(st));
  fail(S, "jogador comum não informa gols de outro", await W.report(w, 4, 3, 1), "42501");
  pass(S, "organizador marca os de quem não informou", await W.report(w, 0, 5, 1));
  fail(S, "quem foi marcado pelo organizador não se autoconfirma", await W.confirm(w, 0, 5, true));
  fail(S, "ninguém confirma os próprios gols", await W.confirm(w, 3, 3, true));
}
// 3. Fechar sem os gols de alguém: fica com 0 e o Goleador sai certo
{
  const S = "3 fechar";
  const w = await W.scenario("T3", { count: 6 });
  await W.report(w, 2, 2, 2);
  for (const v of [0, 1, 3]) await W.confirm(w, v, 2, true);
  for (let i = 0; i < 6; i++) await W.rateAll(w, i);
  pass(S, "fecha com gente sem informar gols", await W.close(w, 0));
  const g = await W.awards(w, "goleador");
  check(S, "Goleador é quem teve os gols confirmados", g.length === 1 && g[0].member_id === w.ids[2] && g[0].votes === 2, JSON.stringify(g));
  fail(S, "rodada fechada não aceita gols", await W.report(w, 4, 4, 1));
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificações OK`);
process.exit(failed.length ? 1 : 0);
