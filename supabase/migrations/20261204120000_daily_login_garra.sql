-- ---------------------------------------------------------------------------
-- Bônus diário e Garra (design em docs/superpowers/specs/2026-12-03-login-diario-garra-design.md, aprovado pelo dono do app em 2026-12-03).
--
-- Bônus diário (calendário do mês, dia de Brasília):
--   primeiro acesso do dia: 20 CC (calculadas no app a partir de daily_logins; nada de moeda gravada)
--   4º dia de cada bloco de 7 (dias 4, 11, 18 e 25): Pacote Pelada (C) no lugar das moedas      -> source 'login_day'
--   6 dos 7 dias de um bloco (1–7, 8–14, 15–21, 22–28): Pacote Destaque (B)                       -> source 'login_week'
--   25 dias no mês: Pacote do Mês, 5 skins sem repetir, chances da faixa A                       -> source 'login_month'
--   Quem começa no meio do período (lançamento ou entrada na pelada): meta = dias restantes − folga (5 no mês, 1 na semana), nunca < 1.
-- Garra: soma dos pacotes ABERTOS desde o lançamento pela faixa (A 5, B 3, C 2, D 1; o Pacote Lendário não conta). A cada 50, um
--   Pacote Lendário (3 skins sem repetir, uma lendária garantida, as outras pelas chances da faixa A)        -> source 'garra'
-- Mês sem conjunto (ou sem lendária): o prêmio fica guardado e sai na próxima chamada em que houver conjunto.
-- Um prêmio por marco: unique (member_id, source, period).
--
-- Espelho no app: lib/daily-login.ts e lib/garra.ts (mesmos números). Mudou aqui, mude lá.
-- ---------------------------------------------------------------------------

-- Dia do lançamento: a partir dele valem o calendário, a Garra e os 40 CC por rodada (LOGIN_LAUNCH_DATE em lib/daily-login.ts).
create function public.login_launch_date()
returns date
language sql
immutable
set search_path = ''
as $$ select date '2026-12-04' $$;
grant execute on function public.login_launch_date() to authenticated;

-- Histórico de acessos: um por participação por dia (data de Brasília). É daqui que saem as CC e as metas.
create table public.daily_logins (
  member_id uuid not null references public.group_members (id) on delete cascade,
  group_id uuid not null references public.groups (id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  primary key (member_id, day)
);
create index daily_logins_group_idx on public.daily_logins (group_id, day);
alter table public.daily_logins enable row level security;
revoke all on public.daily_logins from anon, authenticated;

alter table public.packs drop constraint packs_source_check;
alter table public.packs add constraint packs_source_check
  check (source in ('round', 'goal', 'shop', 'gift', 'monthly', 'login_day', 'login_week', 'login_month', 'garra'));
alter table public.packs drop constraint packs_match_check;
alter table public.packs add constraint packs_match_check
  check (source in ('shop', 'gift', 'login_day', 'login_week', 'login_month', 'garra') or match_id is not null);
alter table public.packs drop constraint packs_size_check;
alter table public.packs add constraint packs_size_check check (size between 1 and 5);
alter table public.pack_items drop constraint pack_items_position_check;
alter table public.pack_items add constraint pack_items_position_check check (position between 1 and 5);
alter table public.packs add column period text;
comment on column public.packs.period is
  'Marco do bônus diário ou da Garra (AAAA-MM-DD, AAAA-MM-wN, AAAA-MM, garra-N): um pacote por marco, por jogador.';
create unique index packs_period_once_idx on public.packs (member_id, source, period) where period is not null;

-- ---------------------------------------------------------------------------
-- Meta de um período (interna): cheia se começou antes do período; senão, dias restantes − folga, nunca abaixo de 1.
-- Devolve null quando o jogador ainda não tinha começado ao fim do período.
-- ---------------------------------------------------------------------------
create function public.login_goal(full_goal integer, grace integer, period_start date, period_end date, start_day date)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when start_day > period_end then null
    when start_day <= period_start then full_goal
    else least(full_goal, greatest(1, (period_end - start_day + 1) - grace))
  end
$$;
revoke execute on function public.login_goal(integer, integer, date, date, date) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Sorteia e grava um pacote de prêmio (interna). Devolve o id, ou null se não há conjunto/lendária (fica para depois) ou se o
-- marco já foi pago. `pack_month` = mês do marco; sem conjunto nele, usa o do mês atual.
-- ---------------------------------------------------------------------------
create function public.grant_reward_pack(
  p_member uuid, p_source text, p_period text, p_tier text, p_size integer, p_month text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  member_group uuid;
  set_month text;
  odds_json jsonb;
  legend_skin text;
  new_pack uuid;
begin
  if exists (select 1 from public.packs p where p.member_id = p_member and p.source = p_source and p.period = p_period) then
    return null;
  end if;
  select gm.group_id into member_group from public.group_members gm where gm.id = p_member;

  set_month := p_month;
  if not exists (select 1 from public.pack_sets s where s.month = set_month) then
    set_month := to_char((now() at time zone 'America/Sao_Paulo')::date, 'YYYY-MM');
    if not exists (select 1 from public.pack_sets s where s.month = set_month) then return null; end if;
  end if;
  if p_source = 'garra' and not exists (select 1 from public.pack_sets s where s.month = set_month and s.rarity = 'lendaria') then
    return null;
  end if;

  select jsonb_object_agg(r.rarity, round(100 * r.sw / r.total, 1)) into odds_json from (
    select s.rarity, sum(o.weight / cnt.c) as sw, sum(sum(o.weight / cnt.c)) over () as total
    from public.pack_sets s
    join public.pack_tier_odds o on o.tier = p_tier and o.rarity = s.rarity
    join (select ps.rarity, count(*)::numeric as c from public.pack_sets ps where ps.month = set_month group by ps.rarity) cnt
      on cnt.rarity = s.rarity
    where s.month = set_month
    group by s.rarity
  ) r;

  drop table if exists pg_temp.reward_items;
  create temp table reward_items (item_position integer, skin text, rarity text) on commit drop;
  insert into pg_temp.reward_items select * from public.draw_pack_multi(set_month, p_tier, p_size);

  -- Pacote Lendário: se o sorteio não trouxe lendária, a mais comum dá lugar a uma lendária do conjunto (peso igual entre elas).
  if p_source = 'garra' and not exists (select 1 from pg_temp.reward_items i where i.rarity = 'lendaria') then
    select s.skin into legend_skin from public.pack_sets s
     where s.month = set_month and s.rarity = 'lendaria'
       and s.skin not in (select i.skin from pg_temp.reward_items i)
     order by random() limit 1;
    if legend_skin is null then return null; end if;
    delete from pg_temp.reward_items i where i.item_position = (select max(i2.item_position) from pg_temp.reward_items i2);
    insert into pg_temp.reward_items (item_position, skin, rarity) values (0, legend_skin, 'lendaria');
    update pg_temp.reward_items i set item_position = x.n
      from (select r.skin, (row_number() over (
              order by case r.rarity when 'lendaria' then 4 when 'epica' then 3 when 'rara' then 2 else 1 end desc, r.skin
            ))::integer as n from pg_temp.reward_items r) x
     where x.skin = i.skin;
  end if;
  if not exists (select 1 from pg_temp.reward_items) then return null; end if;

  insert into public.packs (group_id, member_id, match_id, month, tier, rarity, skin, odds, source, size, period)
  select member_group, p_member, null, set_month, p_tier, i.rarity, i.skin, odds_json, p_source,
    (select count(*)::integer from pg_temp.reward_items), p_period
  from pg_temp.reward_items i where i.item_position = 1
  on conflict (member_id, source, period) where period is not null do nothing
  returning id into new_pack;

  if new_pack is not null and (select count(*) from pg_temp.reward_items) > 1 then
    insert into public.pack_items (pack_id, position, skin, rarity)
    select new_pack, i.item_position, i.skin, i.rarity from pg_temp.reward_items i;
  end if;
  return new_pack;
end;
$$;
revoke execute on function public.grant_reward_pack(uuid, text, text, text, integer, text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Garra de uma participação (interna): soma dos pacotes abertos desde o lançamento, pela faixa.
-- ---------------------------------------------------------------------------
create function public.garra_total(p_member uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(case p.tier when 'A' then 5 when 'B' then 3 when 'C' then 2 else 1 end), 0)::integer
  from public.packs p
  where p.member_id = p_member
    and p.source <> 'garra'
    and p.opened_at is not null
    and p.opened_at >= (public.login_launch_date()::timestamp at time zone 'America/Sao_Paulo')
$$;
revoke execute on function public.garra_total(uuid) from public, anon, authenticated;

-- Entrega os Pacotes Lendários devidos (interna): um por 50 de Garra.
create function public.settle_garra(p_member uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  due integer;
  have integer;
begin
  due := floor(public.garra_total(p_member) / 50.0)::integer;
  select count(*)::integer into have from public.packs p where p.member_id = p_member and p.source = 'garra';
  while have < due loop
    exit when public.grant_reward_pack(p_member, 'garra', 'garra-' || (have + 1), 'A', 3, to_char((now() at time zone 'America/Sao_Paulo')::date, 'YYYY-MM')) is null;
    have := have + 1;
  end loop;
end;
$$;
revoke execute on function public.settle_garra(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Prêmios do bônus diário de uma participação (interna): confere todos os marcos desde o começo dela e paga os que faltam
-- (idempotente; é assim que um prêmio guardado por falta de conjunto sai depois).
-- ---------------------------------------------------------------------------
create function public.settle_daily_login(p_member uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  start_day date;
  month_start date;
  month_end date;
  week_start date;
  week_end date;
  logged integer;
  goal integer;
  w integer;
  login_row record;
begin
  select greatest(public.login_launch_date(), (gm.joined_at at time zone 'America/Sao_Paulo')::date) into start_day
  from public.group_members gm where gm.id = p_member;
  if start_day is null or today < start_day then return; end if;

  -- Dias de pacote em que entrou.
  for login_row in
    select dl.day from public.daily_logins dl
     where dl.member_id = p_member and extract(day from dl.day)::integer in (4, 11, 18, 25)
       and not exists (select 1 from public.packs p where p.member_id = p_member and p.source = 'login_day' and p.period = to_char(dl.day, 'YYYY-MM-DD'))
  loop
    perform public.grant_reward_pack(p_member, 'login_day', to_char(login_row.day, 'YYYY-MM-DD'), 'C', 1, to_char(login_row.day, 'YYYY-MM'));
  end loop;

  month_start := date_trunc('month', start_day)::date;
  while month_start <= today loop
    month_end := (month_start + interval '1 month' - interval '1 day')::date;
    -- Semanas (blocos de 7 até o dia 28).
    for w in 1..4 loop
      week_start := month_start + (w - 1) * 7;
      week_end := week_start + 6;
      continue when week_start > today;
      goal := public.login_goal(6, 1, week_start, week_end, start_day);
      continue when goal is null;
      select count(*)::integer into logged from public.daily_logins dl
       where dl.member_id = p_member and dl.day between greatest(week_start, start_day) and week_end;
      if logged >= goal then
        perform public.grant_reward_pack(p_member, 'login_week', to_char(month_start, 'YYYY-MM') || '-w' || w, 'B', 1, to_char(month_start, 'YYYY-MM'));
      end if;
    end loop;
    -- Mês.
    goal := public.login_goal(25, 5, month_start, month_end, start_day);
    if goal is not null then
      select count(*)::integer into logged from public.daily_logins dl
       where dl.member_id = p_member and dl.day between greatest(month_start, start_day) and month_end;
      if logged >= goal then
        perform public.grant_reward_pack(p_member, 'login_month', to_char(month_start, 'YYYY-MM'), 'A', 5, to_char(month_start, 'YYYY-MM'));
      end if;
    end if;
    month_start := (month_start + interval '1 month')::date;
  end loop;
end;
$$;
revoke execute on function public.settle_daily_login(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Recolhe o dia (o jogador logado chama no primeiro acesso): registra o acesso em TODAS as participações ativas dele e paga os
-- prêmios devidos. Devolve uma linha por participação: se o dia é novo e os pacotes que saíram agora.
-- ---------------------------------------------------------------------------
create function public.claim_daily_login()
returns table (group_id uuid, member_id uuid, day date, is_new boolean, new_packs uuid[])
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  started timestamptz := now();
  member_row record;
  inserted boolean;
begin
  if (select auth.uid()) is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  for member_row in
    select gm.id, gm.group_id, gm.joined_at from public.group_members gm
     where gm.user_id = (select auth.uid()) and gm.deactivated_at is null
     order by gm.joined_at, gm.id
  loop
    perform pg_advisory_xact_lock(hashtextextended('daily-login:' || member_row.id::text, 0));
    inserted := false;
    if today >= greatest(public.login_launch_date(), (member_row.joined_at at time zone 'America/Sao_Paulo')::date) then
      insert into public.daily_logins (member_id, group_id, day) values (member_row.id, member_row.group_id, today)
      on conflict do nothing
      returning true into inserted;
      perform public.settle_daily_login(member_row.id);
      perform public.settle_garra(member_row.id);
    end if;
    return query select member_row.group_id, member_row.id, today, coalesce(inserted, false),
      coalesce((select array_agg(p.id order by p.created_at, p.id) from public.packs p
                 where p.member_id = member_row.id and p.created_at >= started
                   and p.source in ('login_day', 'login_week', 'login_month', 'garra')), '{}'::uuid[]);
  end loop;
end;
$$;
revoke execute on function public.claim_daily_login() from public, anon;
grant execute on function public.claim_daily_login() to authenticated;

-- Dias logados da própria participação nesta pelada (para o calendário e as CC), num array só (sem o teto de linhas da API).
create function public.get_my_login_days(target_group uuid)
returns table (days date[], start_day date)
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select array_agg(dl.day order by dl.day) from public.daily_logins dl where dl.member_id = gm.id), '{}'::date[]),
    greatest(public.login_launch_date(), (gm.joined_at at time zone 'America/Sao_Paulo')::date)
  from public.group_members gm
  where gm.group_id = target_group and gm.user_id = (select auth.uid())
  limit 1
$$;
revoke execute on function public.get_my_login_days(uuid) from public, anon;
grant execute on function public.get_my_login_days(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- open_pack: o mesmo de 20261118120000_monthly_prize_packs.sql, mais a entrega do Pacote Lendário quando a Garra passa de 50.
-- ---------------------------------------------------------------------------
create or replace function public.open_pack(target_pack uuid)
returns table (skin text, rarity text, was_duplicate boolean, coins_awarded integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  pack_row public.packs;
  owner_user uuid;
  is_dup boolean;
  item_row record;
  first_dup boolean;
begin
  select p.* into pack_row from public.packs p where p.id = target_pack for update;
  select gm.user_id into owner_user from public.group_members gm where gm.id = pack_row.member_id and gm.deactivated_at is null;
  if pack_row.id is null or owner_user is distinct from (select auth.uid()) then
    raise exception 'not your pack' using errcode = '42501';
  end if;

  if pack_row.opened_at is not null then
    if exists (select 1 from public.pack_items pi where pi.pack_id = pack_row.id) then
      return query select pi.skin, pi.rarity, pi.was_duplicate, 0 from public.pack_items pi where pi.pack_id = pack_row.id order by pi.position;
    else
      return query select pack_row.skin, pack_row.rarity, pack_row.was_duplicate, pack_row.coins_awarded;
    end if;
    return;
  end if;

  if exists (select 1 from public.pack_items pi where pi.pack_id = pack_row.id) then
    for item_row in select pi.position, pi.skin from public.pack_items pi where pi.pack_id = pack_row.id order by pi.position loop
      select exists (
        select 1 from public.card_skin_purchases cp
         where cp.member_id = pack_row.member_id and cp.skin = item_row.skin and cp.transferred_at is null
      ) into is_dup;
      insert into public.card_skin_purchases (group_id, member_id, skin, price, source, is_spare)
      values (pack_row.group_id, pack_row.member_id, item_row.skin, 0, 'pack', is_dup);
      update public.pack_items set was_duplicate = is_dup where pack_id = pack_row.id and position = item_row.position;
      if item_row.position = 1 then first_dup := is_dup; end if;
    end loop;
    update public.packs set opened_at = now(), was_duplicate = first_dup, coins_awarded = 0 where id = pack_row.id;
    perform pg_advisory_xact_lock(hashtextextended('daily-login:' || pack_row.member_id::text, 0));
    perform public.settle_garra(pack_row.member_id);
    return query select pi.skin, pi.rarity, pi.was_duplicate, 0 from public.pack_items pi where pi.pack_id = pack_row.id order by pi.position;
    return;
  end if;

  select exists (
    select 1 from public.card_skin_purchases cp
     where cp.member_id = pack_row.member_id and cp.skin = pack_row.skin and cp.transferred_at is null
  ) into is_dup;
  insert into public.card_skin_purchases (group_id, member_id, skin, price, source, is_spare)
  values (pack_row.group_id, pack_row.member_id, pack_row.skin, 0, 'pack', is_dup);
  update public.packs set opened_at = now(), was_duplicate = is_dup, coins_awarded = 0 where id = pack_row.id;
  perform pg_advisory_xact_lock(hashtextextended('daily-login:' || pack_row.member_id::text, 0));
  perform public.settle_garra(pack_row.member_id);
  return query select pack_row.skin, pack_row.rarity, is_dup, 0;
end;
$$;
revoke execute on function public.open_pack(uuid) from public, anon;
grant execute on function public.open_pack(uuid) to authenticated;
