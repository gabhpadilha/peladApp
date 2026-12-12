// Limites de uso (login, recorte de foto, lembrete): só a chave secreta usa; o jogador não lê, não grava nem chama as funções.
// Roda no PGlite com todas as migrations; não toca no banco real. Uso: REPO=$(pwd) node supabase/tests/rate-limits/rate-limits.mjs
import { world, check, results } from "../goals-flow/lib.mjs";
const W = await world();
const { db, attempt } = W;
const w = await W.scenario("LIMITE", { count: 2 });

// Como a chave secreta (service_role).
const asService = async (sql, params = []) => {
  await db.exec("set role service_role");
  try { const r = await db.query(sql, params); return { ok: true, rows: r.rows }; }
  catch (e) { return { ok: false, error: e.message, code: e.code }; }
  finally { await db.exec("reset role"); }
};
const S = "limites";
const take = async (limit) => (await asService("select public.rate_limit_take('photo', 'k1', $1, 86400) as ok", [limit])).rows[0].ok;

check(S, "1ª vaga", await take(3) === true);
check(S, "2ª vaga", await take(3) === true);
check(S, "3ª vaga", await take(3) === true);
check(S, "4ª recusada", await take(3) === false);
const count = await asService("select public.rate_limit_count('photo', 'k1', 86400) as n");
check(S, "recusada não conta", count.ok && count.rows[0].n === 3);
const otherKey = await asService("select public.rate_limit_take('photo', 'k2', 3, 86400) as ok");
check(S, "outra chave tem vaga", otherKey.ok && otherKey.rows[0].ok === true);

await asService("select public.rate_limit_record('login_user', 'u1')");
await asService("select public.rate_limit_record('login_user', 'u1')");
const before = await asService("select public.rate_limit_count('login_user', 'u1', 900) as n");
check(S, "conta as erradas", before.ok && before.rows[0].n === 2);
await asService("select public.rate_limit_clear('login_user', 'u1')");
const after = await asService("select public.rate_limit_count('login_user', 'u1', 900) as n");
check(S, "login certo zera", after.ok && after.rows[0].n === 0);

// Evento antigo sai da janela e é apagado no próximo registro.
await db.query("insert into public.rate_limit_events (bucket, key, created_at) values ('login_ip', 'ip1', now() - interval '3 days')");
const old = await asService("select public.rate_limit_count('login_ip', 'ip1', 900) as n");
check(S, "antigo fora da janela", old.ok && old.rows[0].n === 0);
await asService("select public.rate_limit_record('login_ip', 'ip2')");
const pruned = (await db.query("select count(*)::int as n from public.rate_limit_events where created_at < now() - interval '2 days'")).rows[0].n;
check(S, "antigo é apagado", pruned === 0);

const player = w.users[1];
const denied = (name, r) => check(S, name, !r.ok, r.ok ? "ACEITOU (deveria recusar)" : "");
denied("jogador não lê a tabela", await attempt(player, "select * from public.rate_limit_events"));
denied("jogador não grava", await attempt(player, "insert into public.rate_limit_events (bucket, key) values ('x', 'y')"));
denied("jogador não chama take", await attempt(player, "select public.rate_limit_take('photo', 'k3', 5, 60)"));
denied("jogador não zera", await attempt(player, "select public.rate_limit_clear('login_user', 'u1')"));
denied("jogador não conta", await attempt(player, "select public.rate_limit_count('photo', 'k1', 60)"));
await db.exec("set role anon");
let anonOk = true;
try { await db.query("select public.rate_limit_record('login_user', 'x')"); } catch { anonOk = false; }
await db.exec("reset role");
check(S, "anônimo não registra", anonOk === false);

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} ok`);
process.exit(failed.length ? 1 : 0);
