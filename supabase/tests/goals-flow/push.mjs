// Inscrições de notificação (migration 20261122120000): cada um lê, grava e apaga só as próprias.
import { world, check, results } from "./lib.mjs";
const W = await world();
const w = await W.scenario("P1", { count: 3 });
const ins = (who, owner, endpoint) =>
  W.attempt(w.users[who], "insert into public.push_subscriptions (user_id, endpoint, p256dh, auth) values ($1,$2,'k','a')", [w.users[owner], endpoint]);
check("push", "grava a própria", (await ins(1, 1, "https://push.example/1")).ok);
check("push", "não grava no nome de outro", !(await ins(1, 2, "https://push.example/2")).ok);
check("push", "endereço sem https é recusado", !(await ins(2, 2, "http://push.example/3")).ok);
await ins(2, 2, "https://push.example/4");
const seen = await W.attempt(w.users[1], "select endpoint from public.push_subscriptions");
check("push", "só vê as próprias", seen.ok && seen.rows.length === 1, JSON.stringify(seen.rows));
await W.attempt(w.users[1], "delete from public.push_subscriptions where endpoint = 'https://push.example/4'");
check("push", "não apaga a de outro", (await W.db.query("select count(*)::int c from public.push_subscriptions")).rows[0].c === 2);
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificações OK`);
process.exit(failed.length ? 1 : 0);
