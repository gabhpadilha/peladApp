// Bola Murcha com o goleiro (migration 20261204120000): depois de 26/11/2026 o goleiro também concorre; antes, só a linha.
import { world, check, results } from "./lib.mjs";
const W = await world();

// Todos dão 7 para a linha e `gkScore` para o goleiro (P1, posição GOL), com as colunas de goleiro.
async function rateEveryone(w, gkScore) {
  for (let who = 0; who < w.present.length; who++) {
    const rows = w.present
      .filter((id) => id !== w.ids[who])
      .map((id) =>
        id === w.ids[1]
          ? `('${w.match}','${w.ids[who]}','${id}',null,null,null,null,null,null,${gkScore},${gkScore},${gkScore},${gkScore},${gkScore},${gkScore})`
          : `('${w.match}','${w.ids[who]}','${id}',7,7,7,7,7,7,null,null,null,null,null,null)`,
      );
    const r = await W.attempt(w.users[who], `insert into public.evaluations (match_id, evaluator_id, player_id, vel, chu, pas, dri, def, fis, ref, ela, pos, sai, rep, pes) values ${rows.join(",")}`);
    if (!r.ok) throw new Error(`notas de P${who}: ${r.error}`);
  }
}

{
  const S = "1 depois do corte";
  const w = await W.scenario("BM1", { count: 7, date: "2026-12-03" });
  await rateEveryone(w, 4);
  check(S, "fecha", (await W.close(w, 0)).ok);
  const murcha = await W.awards(w, "bola_murcha");
  check(S, "Bola Murcha é do goleiro (menor nota da rodada)", murcha.length === 1 && murcha[0].member_id === w.ids[1], JSON.stringify(murcha));
}
{
  const S = "2 antes do corte";
  const w = await W.scenario("BM2", { count: 7, date: "2026-11-26" });
  await rateEveryone(w, 4);
  check(S, "fecha", (await W.close(w, 0)).ok);
  const murcha = await W.awards(w, "bola_murcha");
  check(S, "rodada de 26/11: goleiro não leva a Bola Murcha", murcha.length > 0 && !murcha.some((a) => a.member_id === w.ids[1]), JSON.stringify(murcha));
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificações OK`);
process.exit(failed.length ? 1 : 0);
