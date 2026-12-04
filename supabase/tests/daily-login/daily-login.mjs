// Bônus diário e Garra (migration 20261204120000): recolhimento uma vez por dia, pacote do dia, da semana e do mês, meta
// proporcional, várias peladas, prêmio guardado sem conjunto e Pacote Lendário a cada 50 de Garra.
// Roda no PGlite com todas as migrations; não toca no banco real. Uso:
//   npm install --no-save @electric-sql/pglite && REPO=$(pwd) node supabase/tests/daily-login/daily-login.mjs
import { world, check, results } from "../goals-flow/lib.mjs";
const W = await world();
const { db } = W;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const tryAs = (user, sql, params = []) => W.attempt(user, sql, params);
const TODAY = (await q("select (now() at time zone 'America/Sao_Paulo')::date::text as d"))[0].d;
const MONTH = TODAY.slice(0, 7);
const PREV = (await q("select to_char((date_trunc('month', $1::date) - interval '1 day'), 'YYYY-MM') as m", [TODAY]))[0].m;
const setLaunch = (day) => db.exec(`create or replace function public.login_launch_date() returns date language sql immutable set search_path = '' as $$ select date '${day}' $$;`);
const claim = async (user) => {
  const r = await tryAs(user, "select * from public.claim_daily_login()");
  if (!r.ok) throw new Error(r.error);
  return r.rows;
};
const packsOf = (member, source) => q("select * from public.packs where member_id = $1 and ($2::text is null or source = $2) order by created_at, id", [member, source ?? null]);
const logins = (member, from, to) => db.query(
  "insert into public.daily_logins (member_id, group_id, day) select $1, gm.group_id, d::date from public.group_members gm, generate_series($2::date, $3::date, interval '1 day') d where gm.id = $1 on conflict do nothing",
  [member, from, to],
);
const skipDays = (member, days) => db.query("delete from public.daily_logins where member_id = $1 and day = any($2::date[])", [member, days]);
const addSet = (month) => db.query(`insert into public.pack_sets (month, skin, design, rarity) values
  ('${month}','lend-1','lend-1','lendaria'),('${month}','lend-2','lend-2','lendaria'),('${month}','epic-1','epic-1','epica'),
  ('${month}','epic-2','epic-2','epica'),('${month}','rara-1','rara-1','rara'),('${month}','rara-2','rara-2','rara'),
  ('${month}','comum-1','comum-1','comum'),('${month}','comum-2','comum-2','comum') on conflict do nothing`);
const openAs = (user, packId) => tryAs(user, "select * from public.open_pack($1)", [packId]);

const A = await W.scenario("DA", { count: 5 });
const B = await W.scenario("DB", { count: 2 });

{
  const S = "1 antes do lançamento";
  await setLaunch("2999-01-01");
  const rows = await claim(A.users[0]);
  check(S, "não registra nada antes do lançamento", rows.length === 1 && rows[0].is_new === false && (await q("select count(*)::int as n from public.daily_logins"))[0].n === 0);
}

await setLaunch(`${PREV}-01`);
await addSet(PREV);
await addSet(MONTH);
await db.query("update public.group_members set joined_at = $2 where id = $1", [A.ids[0], `${PREV}-01T12:00:00Z`]);

{
  const S = "2 mês cheio";
  // Mês passado: todos os dias menos 6 e 13 (6 dias nas semanas 1 e 2, 7 nas 3 e 4).
  await logins(A.ids[0], `${PREV}-01`, `${PREV}-28`);
  await skipDays(A.ids[0], [`${PREV}-06`, `${PREV}-13`]);
  const rows = await claim(A.users[0]);
  const mine = rows.find((r) => r.group_id === A.group);
  check(S, "hoje é novo", mine.is_new === true);
  check(S, "registrou o dia de hoje", (await q("select count(*)::int as n from public.daily_logins where member_id = $1 and day = $2", [A.ids[0], TODAY]))[0].n === 1);
  const day = await packsOf(A.ids[0], "login_day");
  const expectedDayPacks = 4 + [4, 11, 18, 25].filter((d) => Number(TODAY.slice(8)) === d).length;
  check(S, "Pacote Pelada nos dias 4, 11, 18 e 25", day.length === expectedDayPacks && day.every((p) => p.tier === "C" && p.size === 1 && p.match_id === null), `${day.length}`);
  const week = await packsOf(A.ids[0], "login_week");
  check(S, "Destaque nas 4 semanas (6 de 7 vale)", week.length === 4 && week.every((p) => p.tier === "B"), `${week.length}`);
  const month = await packsOf(A.ids[0], "login_month");
  check(S, "Pacote do Mês com 25+ dias", month.length === 1 && month[0].tier === "A" && month[0].size === 5 && month[0].period === PREV);
  const items = await q("select * from public.pack_items where pack_id = $1 order by position", [month[0].id]);
  check(S, "5 skins sem repetir, a 1ª é a mais rara", items.length === 5 && new Set(items.map((i) => i.skin)).size === 5 && items[0].skin === month[0].skin);
  check(S, "os pacotes novos voltam na resposta", mine.new_packs.length === day.length + week.length + month.length);
}

{
  const S = "3 idempotente";
  const before = (await packsOf(A.ids[0])).length;
  const rows = await claim(A.users[0]);
  const mine = rows.find((r) => r.group_id === A.group);
  check(S, "no mesmo dia não é novo nem dá pacote", mine.is_new === false && mine.new_packs.length === 0 && (await packsOf(A.ids[0])).length === before);
}

{
  const S = "4 meta proporcional";
  // Entrou no dia 20 do mês passado e logou do 20 ao 28: meta do mês = (dias até o fim − 5), semana 3 = 1 dia.
  await db.query("update public.group_members set joined_at = $2 where id = $1", [A.ids[1], `${PREV}-20T15:00:00Z`]);
  await logins(A.ids[1], `${PREV}-20`, `${PREV}-28`);
  await claim(A.users[1]);
  const lastDay = Number((await q("select extract(day from (date_trunc('month', $1::date) + interval '1 month' - interval '1 day'))::int as d", [`${PREV}-01`]))[0].d);
  const goal = Math.max(1, lastDay - 20 + 1 - 5);
  const month = await packsOf(A.ids[1], "login_month");
  check(S, `mês: ${goal} dias bastam`, (9 >= goal) === (month.length === 1), `${month.length}`);
  const week = await packsOf(A.ids[1], "login_week");
  check(S, "semana 3 (entrou no dia 20) e semana 4 ganhas", week.map((p) => p.period).sort().join(",") === `${PREV}-w3,${PREV}-w4`, week.map((p) => p.period).join(","));
  check(S, "semanas antes da entrada não contam", !week.some((p) => p.period.endsWith("-w1") || p.period.endsWith("-w2")));
}

{
  const S = "5 várias peladas";
  await db.query("insert into public.group_members (group_id, user_id, role, nickname, position) values ($1, $2, 'player', 'Dois', 'FIX')", [B.group, A.users[2]]);
  const rows = await claim(A.users[2]);
  check(S, "um acesso recolhe nas duas peladas", rows.length === 2 && rows.every((r) => r.is_new === true));
}

{
  const S = "6 desativado";
  await db.query("update public.group_members set deactivated_at = now() where id = $1", [A.ids[3]]);
  const rows = await claim(A.users[3]);
  check(S, "jogador desativado não recolhe", rows.length === 0 && (await q("select count(*)::int as n from public.daily_logins where member_id = $1", [A.ids[3]]))[0].n === 0);
}

{
  const S = "7 sem conjunto";
  await db.query("update public.group_members set joined_at = $2 where id = $1", [A.ids[4], `${PREV}-01T12:00:00Z`]);
  await db.query("delete from public.pack_sets");
  await logins(A.ids[4], `${PREV}-01`, `${PREV}-07`);
  await claim(A.users[4]);
  check(S, "sem conjunto não sai pacote", (await packsOf(A.ids[4])).length === 0);
  await addSet(PREV);
  await addSet(MONTH);
  const rows = await claim(A.users[4]);
  const got = await packsOf(A.ids[4]);
  check(S, "com conjunto, o guardado sai na próxima chamada", rows[0].is_new === false && got.some((p) => p.source === "login_day") && got.some((p) => p.source === "login_week"), got.map((p) => p.source).join(","));
}

{
  const S = "8 Garra";
  const member = A.ids[0];
  const user = A.users[0];
  const garra = async () => (await q("select public.garra_total($1) as n", [member]))[0].n;
  // Pacotes do login de A0: 4 ou 5 Pelada (+2), 4 Destaque (+3) e o do Mês (+5).
  for (const p of await packsOf(member)) await openAs(user, p.id);
  const afterLogin = await garra();
  const expected = (await packsOf(member, "login_day")).length * 2 + 4 * 3 + 5;
  check(S, "soma pela faixa ao abrir", afterLogin === expected, `${afterLogin} vs ${expected}`);
  check(S, "ainda sem Pacote Lendário abaixo de 50", (await packsOf(member, "garra")).length === 0);
  // Presentes Craque (+5) até passar de 50.
  const need = Math.ceil((50 - afterLogin) / 5);
  for (let i = 0; i < need; i++) {
    const id = (await q("insert into public.packs (group_id, member_id, month, tier, rarity, skin, odds, source, price) values ($1,$2,$3,'A','comum','comum-1','{}','shop',1000) returning id", [A.group, member, MONTH]))[0].id;
    await openAs(user, id);
  }
  const legendary = await packsOf(member, "garra");
  check(S, "Garra 50 dá um Pacote Lendário", legendary.length === 1 && legendary[0].size === 3 && legendary[0].period === "garra-1");
  const items = await q("select * from public.pack_items where pack_id = $1 order by position", [legendary[0].id]);
  check(S, "3 skins diferentes, uma lendária garantida (na frente)", items.length === 3 && new Set(items.map((i) => i.skin)).size === 3 && items[0].rarity === "lendaria");
  const before = await garra();
  await openAs(user, legendary[0].id);
  check(S, "abrir o Lendário não soma Garra", (await garra()) === before);
  check(S, "reabrir não cria outro", (await openAs(user, legendary[0].id)).ok && (await packsOf(member, "garra")).length === 1);
  for (let i = 0; i < 10; i++) {
    const id = (await q("insert into public.packs (group_id, member_id, month, tier, rarity, skin, odds, source, price) values ($1,$2,$3,'A','lendaria','lend-1','{}','shop',1000) returning id", [A.group, member, MONTH]))[0].id;
    await openAs(user, id);
  }
  check(S, "lendária por sorte não zera: 100 dá o 2º Lendário", (await packsOf(member, "garra")).length === 2);
}

{
  const S = "9 acesso";
  check(S, "jogador não chama as internas", !(await tryAs(A.users[0], "select public.settle_garra($1)", [A.ids[0]])).ok && !(await tryAs(A.users[0], "select public.grant_reward_pack($1,'garra','x','A',3,'2026-12')", [A.ids[0]])).ok);
  check(S, "não lê a tabela de acessos direto", !(await tryAs(A.users[0], "select * from public.daily_logins")).ok);
  const days = await tryAs(A.users[0], "select * from public.get_my_login_days($1)", [A.group]);
  check(S, "lê os próprios dias pela função", days.ok && days.rows[0].days.length >= 27);
  const other = await tryAs(A.users[1], "select * from public.get_my_login_days($1)", [B.group]);
  check(S, "não lê os dias de outra pelada", other.ok && other.rows.length === 0);
}

const bad = results.filter((r) => !r.ok);
console.log(`\n${results.length - bad.length}/${results.length} verificações OK`);
process.exit(bad.length ? 1 : 0);
