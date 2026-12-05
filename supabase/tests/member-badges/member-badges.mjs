// Insígnias na carta: até 3, só as próprias, só o próprio jogador, leitura pela pelada.
// Roda no PGlite com todas as migrations; não toca no banco real. Uso: REPO=$(pwd) node supabase/tests/member-badges/member-badges.mjs
import { world, check, results } from "../goals-flow/lib.mjs";
const W = await world();
const { db, attempt } = W;
const pass = (s, n, r) => check(s, n, r.ok, r.ok ? "" : `${r.code ?? ""} ${r.error}`);
const fail = (s, n, r, code) => check(s, n, !r.ok && (!code || r.code === code), r.ok ? "ACEITOU (deveria recusar)" : `${r.code ?? ""} ${r.error}`);

const w = await W.scenario("BADGE", { count: 4 });
const other = await W.scenario("OUTRA", { count: 2 });
// Prêmios de mentira: 4 do jogador 2, 1 do jogador 3.
const award = async (member, kind) =>
  (await db.query(
    "insert into public.awards (group_id, match_id, member_id, kind, votes, position) values ($1,$2,$3,$4,1,'FIX') returning id",
    [w.group, w.match, member, kind],
  )).rows[0].id;
const mine = [await award(w.ids[2], "craque"), await award(w.ids[2], "atacante"), await award(w.ids[2], "defensor"), await award(w.ids[2], "goleiro")];
const theirs = await award(w.ids[3], "craque");
const set = (who, member, ids) => attempt(w.users[who], "select public.set_active_badges($1, $2::uuid[])", [member, ids]);
const slots = async (member) => (await db.query("select award_id from public.member_badges where member_id = $1 order by slot", [member])).rows.map((r) => r.award_id);

const S = "insígnias";
pass(S, "coloca 3 na ordem", await set(2, w.ids[2], [mine[2], mine[0], mine[1]]));
check(S, "a ordem fica gravada", JSON.stringify(await slots(w.ids[2])) === JSON.stringify([mine[2], mine[0], mine[1]]));
fail(S, "4 é demais", await set(2, w.ids[2], mine), "22023");
fail(S, "repetida não", await set(2, w.ids[2], [mine[0], mine[0]]), "22023");
fail(S, "prêmio de outro não", await set(2, w.ids[2], [theirs]), "42501");
fail(S, "carta de outro não", await set(3, w.ids[2], [mine[0]]), "42501");
fail(S, "insert direto não", await attempt(w.users[2], "insert into public.member_badges (group_id, member_id, award_id, slot) values ($1,$2,$3,1)", [w.group, w.ids[2], mine[3]]));
pass(S, "troca por outras", await set(2, w.ids[2], [mine[3]]));
check(S, "a troca substitui tudo", JSON.stringify(await slots(w.ids[2])) === JSON.stringify([mine[3]]));
const seen = await attempt(w.users[1], "select count(*)::int as n from public.member_badges");
check(S, "quem é da pelada lê", seen.ok && seen.rows[0].n === 1);
const outsider = await attempt(other.users[0], "select count(*)::int as n from public.member_badges");
check(S, "quem é de fora não lê", outsider.ok && outsider.rows[0].n === 0);
pass(S, "lista vazia tira todas", await set(2, w.ids[2], []));
check(S, "carta sem insígnia", (await slots(w.ids[2])).length === 0);
await db.query("update public.group_members set deactivated_at = now() where id = $1", [w.ids[2]]);
fail(S, "desativado não mexe", await set(2, w.ids[2], [mine[0]]), "42501");

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} ok`);
process.exit(failed.length ? 1 : 0);
