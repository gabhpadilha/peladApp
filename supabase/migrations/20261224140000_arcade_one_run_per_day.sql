-- Cancha Arcade: 1 série valendo por dia de cada modo, no lugar de 3 (pedido do dono do app em 2026-12-24: "uma vez já tava bom").
-- As moedas por série sobem na mesma proporção (×3): 1–2 gols → 15, 3–4 → 30, 5–7 → 45, 8–11 → 60, 12+ → 75. O teto do dia segue em 150.
-- As moedas das séries que já terminaram estão gravadas e não mudam.
-- Com uma série só, abrir o jogo e sair (ou o celular travar) antes da primeira cobrança não gasta a do dia.

create or replace function public.arcade_run_coins(p_goals integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when p_goals >= 12 then 75
    when p_goals >= 8 then 60
    when p_goals >= 5 then 45
    when p_goals >= 3 then 30
    when p_goals >= 1 then 15
    else 0
  end
$$;
revoke execute on function public.arcade_run_coins(integer) from public, anon, authenticated;

alter table public.arcade_runs drop constraint arcade_runs_coins_check;
alter table public.arcade_runs add constraint arcade_runs_coins_check check (coins between 0 and 75);

-- Começar uma série: a que ficou aberta sem nenhuma cobrança é retomada (a mesma, sem novo sorteio); a que já tem cobrança é fechada.
create or replace function public.arcade_start_run(target_group uuid, p_kind text)
returns table (run_id uuid, counts boolean, runs_left integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := public.current_member_id(target_group);
  today date := public.arcade_today();
  open_run public.arcade_runs%rowtype;
  used integer;
  new_run uuid;
begin
  if me is null then raise exception 'not a member' using errcode = '42501'; end if;
  if p_kind not in ('penalti', 'falta') then raise exception 'invalid kind' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('arcade:' || me::text, 0));
  perform public.settle_arcade_ranking(target_group);

  for open_run in select r.* from public.arcade_runs r where r.member_id = me and r.ended_at is null loop
    if exists (select 1 from public.arcade_kicks k where k.run_id = open_run.id) then
      perform public.arcade_finish_run(open_run.id);
    elsif open_run.kind = p_kind and open_run.day = today then
      return query select open_run.id, open_run.counts, case when open_run.counts then 1 else 0 end;
      return;
    else
      delete from public.arcade_runs r where r.id = open_run.id;
    end if;
  end loop;

  select count(*)::integer into used from public.arcade_runs r
   where r.member_id = me and r.day = today and r.kind = p_kind and r.counts;
  insert into public.arcade_runs (group_id, member_id, kind, day, counts)
  values (target_group, me, p_kind, today, used < 1)
  returning id into new_run;
  return query select new_run, used < 1, greatest(0, 1 - used);
end;
$$;
revoke execute on function public.arcade_start_run(uuid, text) from public, anon;
grant execute on function public.arcade_start_run(uuid, text) to authenticated;

-- Resumo da página: o mesmo de 20261221120000_cancha_arcade.sql, com 1 série por dia e sem contar a aberta que não teve cobrança.
create or replace function public.get_my_arcade(target_group uuid)
returns table (
  penalty_runs_left integer, free_kick_runs_left integer,
  penalty_record integer, free_kick_record integer,
  week_days integer, coins_today integer, coins_total integer
)
language sql
stable
security definer
set search_path = ''
as $$
  with me as (select public.current_member_id(target_group) as id),
  runs as (select r.* from public.arcade_runs r, me where r.member_id = me.id),
  used_today as (
    select u.kind from runs u
     where u.counts and u.day = public.arcade_today()
       and (u.ended_at is not null or exists (select 1 from public.arcade_kicks k where k.run_id = u.id))
  )
  select
    greatest(0, 1 - (select count(*) from used_today where kind = 'penalti'))::integer,
    greatest(0, 1 - (select count(*) from used_today where kind = 'falta'))::integer,
    coalesce((select max(points) from runs where kind = 'penalti' and counts), 0)::integer,
    coalesce((select max(points) from runs where kind = 'falta' and counts), 0)::integer,
    (select count(distinct day) from runs where counts and ended_at is not null
      and day between date_trunc('week', public.arcade_today())::date and date_trunc('week', public.arcade_today())::date + 6)::integer,
    coalesce((select sum(coins) from runs where day = public.arcade_today()), 0)::integer,
    coalesce((select sum(coins) from runs), 0)::integer
$$;
revoke execute on function public.get_my_arcade(uuid) from public, anon;
grant execute on function public.get_my_arcade(uuid) to authenticated;
