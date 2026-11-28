-- Gols junto com as notas (2026-11-28, pedido do dono do app: "tá dando muita confusão o negócio de ser dois passos";
-- uma rodada ficou 2 dias travada porque 2 jogadores não informaram os gols).
--
-- Acaba a etapa dos gols trancada antes das notas (migration 20261104120000):
--   - As notas abrem assim que a rodada é criada: `ratings_open` passa a ser sempre verdadeiro (o trigger
--     `guard_ratings_open` continua no lugar, mas não trava mais nada).
--   - Cada um informa os próprios gols no mesmo envio das notas (o app chama `report_goals` antes de inserir).
--   - Quem não informar até a rodada fechar fica com 0 gols (sem linha em `match_goals` = 0).
--   - O próprio jogador pode corrigir os gols até a rodada fechar (corrigir apaga as confirmações; a do
--     organizador sai pelo trigger `match_goals_clear_organizer_confirmation`).
--   - As confirmações (3 "sim" ou o organizador) e todas as contas dos gols não mudam.
-- `finish_goal_check`, `unlock_ratings` e `match_attendance.goals_checked_at` ficam sem uso no app.

create or replace function public.ratings_open(target_match uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select true;
$$;

create or replace function public.report_goals(target_match uuid, target_member uuid, goal_count integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_group uuid;
  current_status public.match_status;
  caller uuid;
  previous smallint;
begin
  select group_id, status into target_group, current_status from public.matches where id = target_match;
  if target_group is null then
    raise exception 'match not found';
  end if;
  caller := public.current_member_id(target_group);
  if caller is null then
    raise exception 'not a member' using errcode = '42501';
  end if;
  if caller <> target_member and not public.is_group_organizer(target_group) then
    raise exception 'only organizers can report goals for others' using errcode = '42501';
  end if;
  if current_status <> 'open' then
    raise exception 'round is not open';
  end if;
  if goal_count is null or goal_count < 0 or goal_count > 15 then
    raise exception 'goals must be between 0 and 15';
  end if;
  if not exists (
    select 1 from public.match_attendance where match_id = target_match and member_id = target_member
  ) then
    raise exception 'player was not in this round';
  end if;

  select goals into previous from public.match_goals where match_id = target_match and member_id = target_member;
  -- Mesmo número de novo: nada muda (nem quem informou, nem as confirmações).
  if previous is not distinct from goal_count::smallint then
    return;
  end if;

  insert into public.match_goals (group_id, match_id, member_id, goals, reported_by)
  values (target_group, target_match, target_member, goal_count, caller)
  on conflict (match_id, member_id) do update
    set goals = excluded.goals, reported_by = excluded.reported_by, updated_at = now();

  -- Número novo: os "sim" e os "não" eram de outro número.
  delete from public.match_goal_confirmations where match_id = target_match and member_id = target_member;
end;
$$;

-- Corrigir a lista da rodada aberta: com as notas sempre abertas, a trava "antes de as notas abrirem" travaria tudo.
-- Agora vale enquanto a rodada estiver aberta; quem já deu ou recebeu nota (ou voto) continua sem poder sair (PA012).
-- Quem entra depois fica pendente para quem já tinha enviado (falta a nota dele).
create or replace function public.update_match_roster(
  target_match uuid,
  present_member_ids uuid[],
  team_numbers smallint[],
  reserve_flags boolean[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_group uuid;
  match_state public.match_status;
begin
  select m.group_id, m.status into target_group, match_state from public.matches m where m.id = target_match;
  if target_group is null or not public.is_group_organizer(target_group) then
    raise exception 'only an organizer edits the roster' using errcode = '42501';
  end if;
  if match_state <> 'open' then
    raise exception 'roster is locked' using errcode = 'PA012';
  end if;

  if coalesce(array_length(present_member_ids, 1), 0) < 2 then
    raise exception 'at least two players must be present';
  end if;
  if array_length(present_member_ids, 1) <> coalesce(array_length(team_numbers, 1), 0)
     or array_length(present_member_ids, 1) <> coalesce(array_length(reserve_flags, 1), 0) then
    raise exception 'every present player needs a team and a reserve flag';
  end if;
  if exists (select 1 from unnest(team_numbers) as t (team) where t.team not in (1, 2)) then
    raise exception 'teams are 1 (white) and 2 (black)';
  end if;
  if (select count(*) from unnest(reserve_flags) as r (reserve) where not r.reserve) < 2 then
    raise exception 'at least two starters are needed';
  end if;
  if (select count(distinct m) from unnest(present_member_ids) as m) <> array_length(present_member_ids, 1) then
    raise exception 'a player appears twice';
  end if;
  if exists (
    select 1 from unnest(present_member_ids) as present (member_id)
    where not exists (
      select 1 from public.group_members gm
      where gm.id = present.member_id and gm.group_id = target_group and gm.deactivated_at is null
    )
  ) then
    raise exception 'only active players of the group can be present';
  end if;

  -- Quem já deu ou recebeu nota (ou voto) não sai: ninguém perde voto, e nota ruim não some pela lista.
  if exists (
    select 1 from public.evaluations e
    where e.match_id = target_match
      and (e.player_id <> all (present_member_ids) or e.evaluator_id <> all (present_member_ids))
  ) or exists (
    select 1 from public.round_votes v
    where v.match_id = target_match
      and (v.voter_id <> all (present_member_ids) or v.nominee_id <> all (present_member_ids))
  ) then
    raise exception 'someone with ratings cannot leave the round' using errcode = 'PA012';
  end if;

  -- Sai quem não está mais na lista (os gols dele saem em cascata).
  delete from public.match_attendance a
  where a.match_id = target_match and a.member_id <> all (present_member_ids);

  -- Quem ficou muda de time ou de reserva; quem é novo entra.
  update public.match_attendance a
  set team = p.team, reserve = p.reserve
  from unnest(present_member_ids, team_numbers, reserve_flags) as p (member_id, team, reserve)
  where a.match_id = target_match and a.member_id = p.member_id;

  insert into public.match_attendance (group_id, match_id, member_id, team, reserve)
  select target_group, target_match, p.member_id, p.team, p.reserve
  from unnest(present_member_ids, team_numbers, reserve_flags) as p (member_id, team, reserve)
  where not exists (select 1 from public.match_attendance a where a.match_id = target_match and a.member_id = p.member_id);
end;
$$;
