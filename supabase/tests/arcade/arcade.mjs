// Cancha Arcade (migration 20261221120000): runs de 3 vidas, servidor decide o goleiro, 1 run que vale por dia de cada tipo,
// moedas por gols (máx. 75 por run, 150 por dia), Garra +1 por dia jogado, objetivo da semana com épica garantida e ranking.
// Roda no PGlite com todas as migrations; não toca no banco real. Uso:
//   npm install --no-save @electric-sql/pglite && REPO=$(pwd) node supabase/tests/arcade/arcade.mjs
import { world, check, results } from "../goals-flow/lib.mjs";
const W = await world();
const { db } = W;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const tryAs = (user, sql, params = []) => W.attempt(user, sql, params);
const TODAY = (await q("select public.arcade_today()::text as d"))[0].d;
const MONTH = TODAY.slice(0, 7);
await db.query(`insert into public.pack_sets (month, skin, design, rarity) values
  ('${MONTH}','lend-1','lend-1','lendaria'),('${MONTH}','epic-1','epic-1','epica'),('${MONTH}','epic-2','epic-2','epica'),
  ('${MONTH}','rara-1','rara-1','rara'),('${MONTH}','comum-1','comum-1','comum'),('${MONTH}','comum-2','comum-2','comum')
  on conflict do nothing`);

const A = await W.scenario("AA", { count: 3 });
const B = await W.scenario("AB", { count: 2 });
const memberOf = new Map([...A.users.map((u, i) => [u, A.ids[i]]), ...B.users.map((u, i) => [u, B.ids[i]])]);
const start = async (user, group, kind) => {
  const r = await tryAs(user, "select * from public.arcade_start_run($1, $2)", [group, kind]);
  if (!r.ok) throw new Error(r.error);
  return r.rows[0];
};
const unthrottle = (run) => db.query("update public.arcade_runs set last_kick_at = now() - interval '5 seconds', ready_at = now() - interval '5 seconds' where id = $1", [run]);
// arcade_kick só aceita a chave secreta: o servidor do app chama com o membro que conferiu no login.
const KICK_SQL = "select * from public.arcade_kick($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)";
const asService = async (sql, params) => {
  try { return { ok: true, rows: (await db.query(sql, params)).rows }; } catch (err) { return { ok: false, error: String(err.message ?? err) }; }
};
const kick = async (user, run, seq, { x = 0, y = 1, power = 0.5, perfect = false, grade, curve = 0, claim = "alvo", tPow = 0.5, tPerf = 0.5, tBall = 0.35, member } = {}) => {
  await unthrottle(run);
  return asService(KICK_SQL, [member ?? memberOf.get(user), run, seq, x, y, power, grade ?? (perfect ? "perfeito" : "ruim"), curve, claim, tPow, tPerf, tBall]);
};
const runRow = async (id) => (await q("select * from public.arcade_runs where id = $1", [id]))[0];

{
  const S = "1 começar e errar";
  const r = await start(A.users[0], A.group, "penalti");
  check(S, "primeira run vale, 1 restante", r.counts === true && r.runs_left === 1);
  const k = await kick(A.users[0], r.run_id, 1, { claim: "fora" });
  check(S, "chute fora tira uma vida", k.ok && k.rows[0].outcome === "fora" && k.rows[0].lives === 2 && k.rows[0].kick_points === 0);
  const fast = await asService(KICK_SQL, [A.ids[0], r.run_id, 2, 0, 1, 0.5, "ruim", 0, "alvo", 0, 0, 0.5]);
  check(S, "chute em menos de 1,5 s é recusado", !fast.ok && /too fast/.test(fast.error));
  await db.query("update public.arcade_runs set last_kick_at = now() - interval '5 seconds', ready_at = now() - interval '1 second' where id = $1", [r.run_id]);
  const slowTaps = await asService(KICK_SQL, [A.ids[0], r.run_id, 2, 0, 1, 0.5, "ruim", 0, "alvo", 0.8, 0.9, 0.5]);
  check(S, "toques mais longos que o tempo que passou são recusados", !slowTaps.ok && /too fast/.test(slowTaps.error));
  const direct = await tryAs(A.users[0], KICK_SQL, [A.ids[0], r.run_id, 2, 3, 1, 1, "perfeito", 0, "alvo", 0, 0, 0.35]);
  check(S, "o celular não chama arcade_kick direto", !direct.ok);
  const order = await kick(A.users[0], r.run_id, 5);
  check(S, "fora de ordem é recusado", !order.ok && /out of order/.test(order.error));
  const other = await kick(A.users[1], r.run_id, 2);
  check(S, "outro jogador não chuta na minha run", !other.ok && /not your run/.test(other.error));
  const outsider = await kick(B.users[0], r.run_id, 2);
  check(S, "nem gente de outra pelada", !outsider.ok);
  const lie = await kick(A.users[0], r.run_id, 2, { x: 9, y: 1, claim: "alvo" });
  check(S, "mira fora do gol dita como alvo vira fora", lie.ok && lie.rows[0].outcome === "fora");
  const post = await kick(A.users[0], r.run_id, 3, { x: 3.6, y: 1, claim: "alvo" });
  check(S, "na trave acaba a run", post.ok && post.rows[0].outcome === "trave" && post.rows[0].lives === 0 && post.rows[0].ended === true);
  check(S, "sem gol, sem moeda", (await runRow(r.run_id)).coins === 0);
  const after = await kick(A.users[0], r.run_id, 4);
  check(S, "run fechada não aceita chute", !after.ok && /run ended/.test(after.error));
}

{
  const S = "2 goleiro e pontos";
  // Muitas cobranças no canto, fortes e perfeitas: quase sempre gol. Fracas no meio: quase sempre defesa.
  let strongGoals = 0, weakSaves = 0, n = 0;
  for (let i = 0; i < 10; i++) {
    const r = await start(A.users[2], A.group, i % 2 ? "falta" : "penalti");
    let seq = 1;
    for (; seq <= 20; seq++) {
      // um perfeito e um bom, alternados (só perfeito forte seguido é coisa de robô e não paga: parte 11)
      const isPerfect = seq % 2 === 1;
      const k = await kick(A.users[2], r.run_id, seq, { x: 3.2, y: 2.0, power: 0.95, grade: isPerfect ? "perfeito" : "bom" });
      if (!k.ok) throw new Error(k.error);
      if (isPerfect) n++;
      if (isPerfect && k.rows[0].outcome === "gol") strongGoals++;
      if (k.rows[0].ended) break;
    }
  }
  for (let i = 0; i < 4; i++) {
    const r = await start(A.users[1], A.group, "penalti");
    for (let seq = 1; seq <= 20; seq++) {
      const k = await kick(A.users[1], r.run_id, seq, { x: 0.3, y: 0.8, power: 0.3 });
      if (k.rows[0].outcome === "defesa") weakSaves++;
      if (k.rows[0].ended) break;
    }
  }
  check(S, "canto forte e perfeito entra quase sempre", strongGoals / n > 0.75, `${strongGoals}/${n}`);
  check(S, "fraco no meio é defesa quase sempre", weakSaves >= 6, `${weakSaves} defesas em 4 runs`);
  const kicks = await q("select k.* from public.arcade_kicks k join public.arcade_runs r on r.id = k.run_id where r.member_id = $1 and k.outcome = 'gol' order by k.id", [A.ids[2]]);
  check(S, "gol vale pelo menos 100 × fase", kicks.every((k) => k.points >= 100 * k.phase));
  const defs = await q("select * from public.arcade_kicks where outcome = 'defesa'");
  check(S, "na defesa o goleiro vai na bola", defs.every((k) => Math.abs(k.keeper_x - k.aim_x) < 1e-4 && Math.abs(k.keeper_y - k.aim_y) < 1e-4));
}

{
  const S = "3 limite de runs e moedas";
  const counted = await q("select kind, count(*)::int as n from public.arcade_runs where member_id = $1 and counts group by kind", [A.ids[2]]);
  check(S, "só 1 run de cada vale por dia", counted.length === 2 && counted.every((c) => c.n === 1), JSON.stringify(counted));
  const extra = await q("select * from public.arcade_runs where member_id = $1 and not counts", [A.ids[2]]);
  check(S, "as outras são treino, sem moeda", extra.length === 8 && extra.every((r) => r.coins === 0));
  const coins = await q("select sum(coins)::int as c, max(coins)::int as m from public.arcade_runs where member_id = $1", [A.ids[2]]);
  check(S, "no máximo 75 por run e 150 por dia", coins[0].m <= 75 && coins[0].c <= 150, JSON.stringify(coins[0]));
  const bands = await q("select public.arcade_run_coins(0) a, public.arcade_run_coins(2) b, public.arcade_run_coins(4) c, public.arcade_run_coins(7) d, public.arcade_run_coins(11) e, public.arcade_run_coins(99) f");
  check(S, "faixas 0/15/30/45/60/75", JSON.stringify(Object.values(bands[0])) === "[0,15,30,45,60,75]");
  const summary = (await tryAs(A.users[2], "select * from public.get_my_arcade($1)", [A.group])).rows[0];
  check(S, "resumo: nenhuma run restante hoje", summary.penalty_runs_left === 0 && summary.free_kick_runs_left === 0);
  check(S, "resumo: moedas de hoje batem", summary.coins_today === coins[0].c && summary.coins_total === coins[0].c);
  check(S, "resumo: recorde é a melhor run que vale", summary.penalty_record === (await q("select max(points)::int as p from public.arcade_runs where member_id = $1 and kind = 'penalti' and counts", [A.ids[2]]))[0].p);
}

{
  const S = "4 abandonar";
  const r1 = await start(B.users[0], B.group, "falta");
  await kick(B.users[0], r1.run_id, 1, { claim: "barreira" });
  const r2 = await start(B.users[0], B.group, "falta");
  const old = await runRow(r1.run_id);
  check(S, "começar outra fecha a aberta", old.ended_at !== null && old.lives === 2);
  check(S, "a abandonada gastou uma run", r2.runs_left === 0 && r2.counts === false);

  // Abrir e sair sem bater não gasta a série do dia, nem trocando de modo.
  const left = async () => (await tryAs(B.users[1], "select * from public.get_my_arcade($1)", [B.group])).rows[0];
  const a = await start(B.users[1], B.group, "falta");
  check(S, "aberta sem cobrança ainda aparece disponível", (await left()).free_kick_runs_left === 1);
  const again = await start(B.users[1], B.group, "falta");
  check(S, "reabrir retoma a mesma série, sem novo sorteio", again.run_id === a.run_id && again.counts && again.runs_left === 1);
  const other = await start(B.users[1], B.group, "penalti");
  check(S, "trocar de modo não gasta a outra", other.counts && (await left()).free_kick_runs_left === 1 && (await left()).penalty_runs_left === 1);
  await kick(B.users[1], (await start(B.users[1], B.group, "falta")).run_id, 1, { claim: "fora" });
  check(S, "bateu uma vez, gastou a do dia", (await left()).free_kick_runs_left === 0);
}

{
  const S = "5 Garra e objetivo da semana";
  const me = A.ids[0];
  const garraBefore = (await q("select public.garra_total($1) as g", [me]))[0].g;
  // 4 dias anteriores da semana atual (ou da passada, se hoje é segunda) com run que vale.
  const days = (await q("select (date_trunc('week', public.arcade_today())::date + i)::text as d from generate_series(0, 6) i")).map((r) => r.d).filter((d) => d !== TODAY).slice(0, 4);
  for (const d of days) {
    await db.query("insert into public.arcade_runs (group_id, member_id, kind, day, counts, lives, ended_at) values ($1, $2, 'penalti', $3, true, 0, now())", [A.group, me, d]);
  }
  const garraMid = (await q("select public.garra_total($1) as g", [me]))[0].g;
  check(S, "+1 de Garra por dia jogado", garraMid === garraBefore + days.length, `${garraBefore} → ${garraMid}`);
  check(S, "sem 5 dias, sem pacote", (await q("select count(*)::int n from public.packs where member_id = $1 and source = 'arcade_week'", [me]))[0].n === 0);
  const r = await start(A.users[0], A.group, "falta");
  for (let seq = 1; seq <= 3; seq++) await kick(A.users[0], r.run_id, seq, { claim: "fora" });
  const packs = await q("select * from public.packs where member_id = $1 and source = 'arcade_week'", [me]);
  const inWeek = new Set([...days, TODAY].map((d) => d)).size;
  if (inWeek >= 5) {
    check(S, "5º dia dá o pacote da semana", packs.length === 1 && packs[0].tier === "B");
    check(S, "com épica garantida", packs[0]?.rarity === "epica" || packs[0]?.rarity === "lendaria", packs[0]?.rarity);
    const again = await start(A.users[0], A.group, "falta");
    for (let seq = 1; seq <= 3; seq++) await kick(A.users[0], again.run_id, seq, { claim: "fora" });
    check(S, "só um pacote por semana", (await q("select count(*)::int n from public.packs where member_id = $1 and source = 'arcade_week'", [me]))[0].n === 1);
    const open = await tryAs(A.users[0], "select * from public.open_pack($1)", [packs[0].id]);
    check(S, "o pacote abre", open.ok && open.rows[0].skin === packs[0].skin, open.error);
  }
}

{
  const S = "6 ranking e acesso";
  const rank = await tryAs(A.users[1], "select * from public.get_arcade_week_ranking($1)", [A.group]);
  check(S, "ranking da pelada tem os dois tipos", rank.ok && rank.rows.some((r) => r.kind === "penalti") && rank.rows.some((r) => r.kind === "falta"));
  check(S, "ranking em ordem de pontos", rank.rows.filter((r) => r.kind === "penalti").every((r, i, a) => i === 0 || a[i - 1].best_points >= r.best_points));
  const outsider = await tryAs(B.users[0], "select * from public.get_arcade_week_ranking($1)", [A.group]);
  check(S, "outra pelada não vê", outsider.ok && outsider.rows.length === 0);
  const direct = await tryAs(A.users[0], "select * from public.arcade_runs");
  check(S, "tabela fechada para o jogador", !direct.ok);
  const write = await tryAs(A.users[0], "update public.arcade_runs set coins = 5");
  check(S, "não dá para gravar moedas direto", !write.ok);
  const internal = await tryAs(A.users[0], "select public.arcade_finish_run(gen_random_uuid())");
  check(S, "funções internas fechadas", !internal.ok);
  const notMember = await tryAs(B.users[0], "select * from public.arcade_start_run($1, 'penalti')", [A.group]);
  check(S, "não começa run em pelada alheia", !notMember.ok);
}

{
  const S = "7 prêmio do ranking da semana";
  const lastWeek = (await q("select (date_trunc('week', public.arcade_today())::date - 7)::text as d"))[0].d;
  const g = B.group;
  // semana passada na pelada B: pênalti com 2 jogadores (B0 1º, B1 2º); falta só B1
  const add = (member, kind, points, at) => db.query("insert into public.arcade_runs (group_id, member_id, kind, day, counts, lives, points, ended_at) values ($1,$2,$3,$4,true,0,$5,$6)", [g, member, kind, lastWeek, points, at]);
  await add(B.ids[0], "penalti", 900, "2026-01-01T10:00:00Z");
  await add(B.ids[1], "penalti", 900, "2026-01-01T11:00:00Z");
  await add(B.ids[1], "falta", 400, "2026-01-01T12:00:00Z");
  await add(B.ids[0], "falta", 0, "2026-01-01T12:00:00Z");
  await start(B.users[1], g, "penalti");
  const packs = await q("select member_id, tier, period from public.packs where source = 'arcade_rank' order by period, tier");
  const of = (m, k) => packs.find((p) => p.member_id === m && p.period.endsWith(k));
  check(S, "1º do pênalti (empate: quem fez primeiro) ganha Destaque", of(B.ids[0], "penalti")?.tier === "B");
  check(S, "2º do pênalti ganha Pelada", of(B.ids[1], "penalti")?.tier === "C");
  check(S, "1º da falta ganha Destaque", of(B.ids[1], "falta")?.tier === "B");
  check(S, "run sem pontos não entra no ranking", !of(B.ids[0], "falta"));
  check(S, "3 pacotes no total", packs.length === 3, JSON.stringify(packs));
  await start(B.users[0], g, "falta");
  check(S, "não paga duas vezes", (await q("select count(*)::int n from public.packs where source = 'arcade_rank'"))[0].n === 3);
  check(S, "a semana atual ainda não paga", (await q("select count(*)::int n from public.packs where source = 'arcade_rank' and period like $1", [(await q("select to_char(date_trunc('week', public.arcade_today()), 'IYYY-\"w\"IW') as w"))[0].w + "%"]))[0].n === 0);
}

{
  const S = "8 dias de Garra";
  const r = await tryAs(A.users[0], "select public.get_my_arcade_days($1) as d", [A.group]);
  check(S, "conta os dias com run que vale", r.ok && r.rows[0].d >= 5, JSON.stringify(r.rows?.[0]));
}

{
  // Migration 20261223120000: o goleiro defende se chegar antes da bola (tempo de voo da física do servidor).
  const S = "10 skill gap do goleiro";
  const save = async (kind, phase, x, y, t, grade, spot = null) =>
    (await q("select public.arcade_save_chance($1,$2,$3,$4,$5,$6,$7) as s", [kind, phase, x, y, t, grade, spot]))[0].s;
  const pct = (v) => Math.round(v * 100);
  // tempos de voo da física (fisica.js) para cada força: pênalti 100% ≈ 0,35 s, 55% ≈ 0,48 s, 30% ≈ 0,61 s
  const table = [];
  for (const grade of ["perfeito", "bom", "normal", "ruim"]) {
    const row = { nota: grade };
    for (const [label, x, y] of [["ângulo", 3.1, 2.1], ["canto meia altura", 2.4, 1.0], ["meio", 0.2, 1.0]]) {
      row[`${label} forte`] = `${pct(1 - await save("penalti", 1, x, y, 0.35, grade))}–${pct(1 - await save("penalti", 8, x, y, 0.35, grade))}% gol`;
    }
    row["canto, meia força"] = `${pct(1 - await save("penalti", 1, 2.4, 1.0, 0.48, grade))}–${pct(1 - await save("penalti", 8, 2.4, 1.0, 0.48, grade))}% gol`;
    table.push(row);
  }
  console.table(table);
  for (const phase of [1, 8]) {
    const corner = (t, grade) => save("penalti", phase, 2.4, 1.0, t, grade);
    const pf = await corner(0.35, "perfeito"), pm = await corner(0.48, "perfeito"), weak = await corner(0.61, "perfeito");
    const bf = await corner(0.35, "bom"), nf = await corner(0.35, "normal"), rf = await corner(0.35, "ruim");
    const angle = await save("penalti", phase, 3.1, 2.1, 0.36, "perfeito"), middle = await save("penalti", phase, 0.2, 1.0, 0.34, "perfeito");
    check(S, `pênalti ${phase}º gol: forte e perfeito no ângulo entra`, angle <= 0.02, pct(angle) + "%");
    check(S, `pênalti ${phase}º gol: forte e perfeito no canto quase sempre entra`, pf <= 0.15, pct(pf) + "%");
    check(S, `pênalti ${phase}º gol: meia força no canto é bem mais defendido`, pm >= pf + 0.4, pct(pm) + "%");
    check(S, `pênalti ${phase}º gol: chute fraco no canto é defendido`, weak >= 0.9, pct(weak) + "%");
    check(S, `pênalti ${phase}º gol: perfeito < bom ≤ normal ≤ ruim`, pf < bf && bf <= nf && nf <= rf, [pf, bf, nf, rf].map(pct).join(" < "));
    check(S, `pênalti ${phase}º gol: forte no meio, o goleiro pega`, middle >= 0.95, pct(middle) + "%");
    // falta do local 1 (bola em x = 4,5, a 20 m): o goleiro fica a 0,5 m à esquerda, a barreira cobre a direita
    const lowKeeper = await save("falta", phase, -3.0, 0.25, 0.67, "perfeito", 1);
    const keeperAngle = await save("falta", phase, -3.1, 2.15, 0.69, "perfeito", 1);
    const keeperAngleBad = await save("falta", phase, -3.1, 2.15, 0.69, "bom", 1);
    const overWall = await save("falta", phase, 3.0, 2.1, 0.82, "perfeito", 2);
    check(S, `falta ${phase}º gol: rasteiro no canto do goleiro, até forte e perfeito, é defendido`, lowKeeper >= 0.9, pct(lowKeeper) + "%");
    check(S, `falta ${phase}º gol: no ângulo dele, forte e perfeito pode entrar`, keeperAngle <= (phase === 1 ? 0.25 : 0.7), pct(keeperAngle) + "%");
    check(S, `falta ${phase}º gol: no ângulo dele sem perfeito, ele pega bem mais`, keeperAngleBad >= keeperAngle + 0.25, pct(keeperAngleBad) + "%");
    check(S, `falta ${phase}º gol: por cima da barreira, forte e perfeito entra`, overWall <= 0.05, pct(overWall) + "%");
  }
  // pouca sorte: 0,1 s a mais ou a menos de voo vira quase certeza
  const early = await save("penalti", 1, 2.4, 1.0, 0.36, "perfeito"), late = await save("penalti", 1, 2.4, 1.0, 0.56, "perfeito");
  check(S, "o resultado depende do chute, não do dado", early <= 0.15 && late >= 0.95, `${pct(early)}% e ${pct(late)}%`);
}

{
  const S = "11 robô do perfeito";
  // 12 chutes fortes e perfeitos seguidos: nenhuma pessoa acerta essa faixa toda vez. A run não paga nem entra no ranking.
  const r = await start(B.users[1], B.group, "penalti");
  let last;
  for (let seq = 1; seq <= 60; seq++) {
    last = await kick(B.users[1], r.run_id, seq, { x: seq % 2 ? 3.2 : -3.2, y: 2.1, power: 0.95, grade: "perfeito" });
    if (!last.ok) throw new Error(last.error);
    if (last.rows[0].ended) break;
  }
  const row = await runRow(r.run_id);
  check(S, "run suspeita", row.suspect === true, `${row.kicks} chutes`);
  check(S, "não paga moeda nem pontos", row.coins === 0 && row.points === 0, JSON.stringify({ coins: row.coins, points: row.points }));
  check(S, "o banco sorteia o local da falta e o cursor", last.rows[0].next_spot >= 0 && last.rows[0].next_spot <= 4 && last.rows[0].next_bar >= 0 && last.rows[0].next_bar < 2);
}

{
  // Migration 20261224120000: no chute no meio o goleiro pode ter pulado antes (aposta do batedor).
  const S = "12 pênalti no meio";
  const commit = async (phase, grade) => (await q("select public.arcade_keeper_commit_chance($1,$2) as c", [phase, grade]))[0].c;
  const center = async (phase, y, t, grade, committed) =>
    (await q("select public.arcade_penalty_center_save($1,0.2,$2,$3,$4,$5) as s", [phase, y, t, grade, committed]))[0].s;
  const pct = (v) => Math.round(v * 100);
  const c1 = await commit(1, "perfeito"), c8 = await commit(8, "perfeito"), cr = await commit(1, "ruim");
  check(S, "no 1º gol ele pula antes em 70%, no 8º em 40%", Math.abs(c1 - 0.7) < 0.01 && Math.abs(c8 - 0.4) < 0.01, `${pct(c1)}% e ${pct(c8)}%`);
  check(S, "chute mal batido: ele espera mais", cr < c1 * 0.5, pct(cr) + "%");
  check(S, "pulou antes: o meio é gol", (await center(1, 1.0, 0.35, "ruim", true)) === 0);
  check(S, "ficou: o meio fraco é defesa", (await center(1, 1.0, 0.5, "perfeito", false)) >= 0.95);
  const high = await center(8, 1.8, 0.36, "perfeito", false);
  check(S, "ficou: forte, alto e perfeito passa às vezes", high <= 0.5 && high > 0.3, pct(high) + "%");
  const goal = (await center(1, 1.0, 0.35, "perfeito", false));
  const total = c1 * 1 + (1 - c1) * (1 - goal);
  console.log(`   meio forte e perfeito, 1º gol: ${pct(total)}% de gol; 8º gol: ${pct(c8)}%`);
  // no arcade_kick: muitos chutes no meio, parte entra e parte é defendida
  const r = await start(A.users[2], A.group, "penalti");
  let goals = 0, saves = 0, seq = 1, run = r.run_id, flew = true;
  for (let i = 0; i < 40; i++) {
    const k = await kick(A.users[2], run, seq, { x: 0.1, y: 0.9, power: 0.6, grade: "bom", tBall: 0.45 });
    if (!k.ok) throw new Error(k.error);
    const row = k.rows[0];
    if (row.outcome === "gol") { goals++; flew &&= Math.abs(row.keeper_x) > 1.5; } else saves++;
    seq++;
    if (row.ended) { run = (await start(A.users[2], A.group, "penalti")).run_id; seq = 1; }
  }
  check(S, "no gol pelo meio o goleiro voa para um canto", flew);
  check(S, "chutes no meio: entra e é defendido", goals >= 8 && saves >= 4, `${goals} gols, ${saves} defesas`);
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificações ok`);
process.exit(failed.length ? 1 : 0);
