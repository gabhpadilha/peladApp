// Fut 7 e esquema por time na mesa: formato aceito, só o organizador troca o esquema, valor fora do padrão é recusado.
// Roda no PGlite com todas as migrations; não toca no banco real. Uso: REPO=$(pwd) node supabase/tests/team-schemes/team-schemes.mjs
import { world, check, results } from "../goals-flow/lib.mjs";
const W = await world();
const { db, attempt } = W;
const pass = (s, n, r) => check(s, n, r.ok, r.ok ? "" : `${r.code ?? ""} ${r.error}`);
const fail = (s, n, r, code) => check(s, n, !r.ok && (!code || r.code === code), r.ok ? "ACEITOU (deveria recusar)" : `${r.code ?? ""} ${r.error}`);

const w = await W.scenario("FUT7", { count: 4 });
const other = await W.scenario("OUTRA", { count: 2 });
const S = "fut 7";
const asAdmin = async (sql, params) => { try { await db.query(sql, params); return { ok: true }; } catch (e) { return { ok: false, error: e.message, code: e.code }; } };
pass(S, "pelada aceita o formato fut7", await asAdmin("update public.groups set format = 'fut7' where id = $1", [w.group]));
fail(S, "formato inventado não", await asAdmin("update public.groups set format = 'fut6' where id = $1", [w.group]), "23514");

const scheme = async () => (await db.query("select scheme_team_1, scheme_team_2 from public.matches where id = $1", [w.match])).rows[0];
const setScheme = (who, team, value) =>
  attempt(who, `update public.matches set scheme_team_${team} = $1 where id = $2 returning id`, [value, w.match]);
const T = "esquema na mesa";
const byOrganizer = await setScheme(w.users[0], 1, "3-2-1");
check(T, "organizador troca o do Branco", byOrganizer.ok && byOrganizer.rows.length === 1, byOrganizer.error);
pass(T, "organizador troca o do Preto", await setScheme(w.users[0], 2, "2-2-2"));
check(T, "os dois ficam gravados", JSON.stringify(await scheme()) === JSON.stringify({ scheme_team_1: "3-2-1", scheme_team_2: "2-2-2" }));
const byPlayer = await setScheme(w.users[2], 1, "2-3-1");
check(T, "jogador não troca", byPlayer.ok && byPlayer.rows.length === 0);
const byOutsider = await setScheme(other.users[0], 1, "2-3-1");
check(T, "organizador de outra pelada não troca", byOutsider.ok && byOutsider.rows.length === 0);
check(T, "nada mudou depois das recusas", (await scheme()).scheme_team_1 === "3-2-1");
fail(T, "esquema fora do padrão não", await setScheme(w.users[0], 1, "qualquer"), "23514");
pass(T, "voltar ao padrão (null)", await setScheme(w.users[0], 1, null));

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} ok`);
process.exit(failed.length ? 1 : 0);
