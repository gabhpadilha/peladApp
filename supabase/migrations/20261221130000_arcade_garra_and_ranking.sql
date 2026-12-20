-- Cancha Arcade: dias que deram Garra (+1 por dia com run que vale jogada até o fim), para a tela da Loja mostrar a mesma
-- Garra que o banco usa em `garra_total`/`settle_garra`.
create function public.get_my_arcade_days(target_group uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(distinct r.day)::integer
  from public.arcade_runs r
  where r.member_id = public.current_member_id(target_group) and r.counts and r.ended_at is not null
$$;
revoke execute on function public.get_my_arcade_days(uuid) from public, anon;
grant execute on function public.get_my_arcade_days(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Prêmio do ranking semanal (decisão do dono em 2026-12-20, setor-economia): em cada run (pênalti e falta), pela melhor run da
-- semana de cada um na pelada: 1º lugar Pacote Destaque (faixa B), 2º e 3º Pacote Pelada (faixa C). Empate: quem fez primeiro.
-- A insígnia do 1º lugar depende da arte (Estúdio de cartas) e fica para depois.
-- Pago na primeira run de alguém da pelada depois que a semana fecha (segunda a domingo, horário de Brasília); olha as 4 últimas.
-- ---------------------------------------------------------------------------
alter table public.packs drop constraint packs_source_check;
alter table public.packs add constraint packs_source_check
  check (source in ('round', 'goal', 'shop', 'gift', 'monthly', 'login_day', 'login_week', 'login_month', 'garra', 'arcade_week', 'arcade_rank'));
alter table public.packs drop constraint packs_match_check;
alter table public.packs add constraint packs_match_check
  check (source in ('shop', 'gift', 'login_day', 'login_week', 'login_month', 'garra', 'arcade_week', 'arcade_rank') or match_id is not null);

create function public.settle_arcade_ranking(p_group uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  this_week date := date_trunc('week', public.arcade_today())::date;
  winner record;
begin
  perform pg_advisory_xact_lock(hashtextextended('arcade-rank:' || p_group::text, 0));
  for winner in
    with best as (
      select date_trunc('week', r.day)::date as week_start, r.kind, r.member_id, max(r.points) as points,
             min(r.ended_at) as first_at
      from public.arcade_runs r
      join public.group_members gm on gm.id = r.member_id and gm.deactivated_at is null
      where r.group_id = p_group and r.counts and r.ended_at is not null and r.points > 0
        and r.day >= this_week - 28 and r.day < this_week
      group by 1, 2, 3
    ), ranked as (
      select b.*, row_number() over (partition by b.week_start, b.kind order by b.points desc, b.first_at) as place
      from best b
    )
    select * from ranked where place <= 3
  loop
    perform public.grant_reward_pack(
      winner.member_id, 'arcade_rank',
      to_char(winner.week_start, 'IYYY-"w"IW') || '-' || winner.kind,
      case when winner.place = 1 then 'B' else 'C' end, 1,
      to_char(winner.week_start + 6, 'YYYY-MM'));
  end loop;
end;
$$;
revoke execute on function public.settle_arcade_ranking(uuid) from public, anon, authenticated;

-- Começar uma run também paga o ranking das semanas que já fecharam nesta pelada.
create or replace function public.arcade_start_run(target_group uuid, p_kind text)
returns table (run_id uuid, counts boolean, runs_left integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := public.current_member_id(target_group);
  today date := public.arcade_today();
  open_run uuid;
  used integer;
  new_run uuid;
begin
  if me is null then raise exception 'not a member' using errcode = '42501'; end if;
  if p_kind not in ('penalti', 'falta') then raise exception 'invalid kind' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('arcade:' || me::text, 0));

  for open_run in select r.id from public.arcade_runs r where r.member_id = me and r.ended_at is null loop
    perform public.arcade_finish_run(open_run);
  end loop;
  perform public.settle_arcade_ranking(target_group);

  select count(*)::integer into used from public.arcade_runs r
   where r.member_id = me and r.day = today and r.kind = p_kind and r.counts;
  insert into public.arcade_runs (group_id, member_id, kind, day, counts)
  values (target_group, me, p_kind, today, used < 3)
  returning id into new_run;
  return query select new_run, used < 3, greatest(0, 3 - used);
end;
$$;
