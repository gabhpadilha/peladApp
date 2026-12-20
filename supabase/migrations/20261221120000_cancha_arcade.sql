-- Cancha Arcade (minigame de pênalti e falta), decisões do dono em 2026-12-20 e 2026-12-21 (setor-minigame/decisoes.md).
-- Runs separadas de pênalti e de falta, com 3 vidas: gol soma pontos, erro tira uma vida, a dificuldade sobe a cada gol.
-- 3 runs de cada por dia valem prêmio (horário de Brasília); depois, treino livre sem prêmio (não grava nada).
-- Quem decide se foi gol é o servidor: o celular manda a mira (onde a bola cruza a linha do gol), a força e o "perfeito";
-- o goleiro, os pontos, as vidas e as moedas saem daqui. O que sobra para trapacear (mandar a mira perfeita) tem teto:
-- no máximo 5 CC por run e 30 CC por dia.
-- Prêmios: CanchaCoins pela quantidade de gols da run; +1 de Garra por dia em que jogou uma run que vale; objetivo da semana
-- (jogar em 5 dias da semana) dá 1 pacote com uma épica garantida.

-- ---------------------------------------------------------------------------
-- Tabelas (sem acesso direto: tudo pelas funções abaixo)
-- ---------------------------------------------------------------------------
create table public.arcade_runs (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  member_id uuid not null references public.group_members (id) on delete cascade,
  kind text not null check (kind in ('penalti', 'falta')),
  day date not null,
  counts boolean not null,
  lives integer not null default 3 check (lives between 0 and 3),
  goals integer not null default 0 check (goals >= 0),
  streak integer not null default 0 check (streak >= 0),
  kicks integer not null default 0 check (kicks between 0 and 60),
  points integer not null default 0 check (points >= 0),
  coins integer not null default 0 check (coins between 0 and 5),
  started_at timestamptz not null default now(),
  last_kick_at timestamptz,
  ended_at timestamptz
);
create index arcade_runs_member_day_idx on public.arcade_runs (member_id, day, kind);
create index arcade_runs_group_day_idx on public.arcade_runs (group_id, day) where ended_at is not null and counts;
create unique index arcade_runs_one_open_idx on public.arcade_runs (member_id) where ended_at is null;

create table public.arcade_kicks (
  id bigint generated always as identity primary key,
  run_id uuid not null references public.arcade_runs (id) on delete cascade,
  seq integer not null check (seq between 1 and 60),
  phase integer not null,
  aim_x real not null,
  aim_y real not null,
  power real not null,
  perfect boolean not null,
  curve real not null,
  claim text not null check (claim in ('alvo', 'fora', 'trave', 'barreira')),
  outcome text not null check (outcome in ('gol', 'defesa', 'fora', 'trave', 'barreira')),
  keeper_x real not null,
  keeper_y real not null,
  points integer not null default 0,
  created_at timestamptz not null default now(),
  unique (run_id, seq)
);

alter table public.arcade_runs enable row level security;
alter table public.arcade_kicks enable row level security;
revoke all on public.arcade_runs from public, anon, authenticated;
revoke all on public.arcade_kicks from public, anon, authenticated;

-- Pacote do objetivo da semana
alter table public.packs drop constraint packs_source_check;
alter table public.packs add constraint packs_source_check
  check (source in ('round', 'goal', 'shop', 'gift', 'monthly', 'login_day', 'login_week', 'login_month', 'garra', 'arcade_week'));
alter table public.packs drop constraint packs_match_check;
alter table public.packs add constraint packs_match_check
  check (source in ('shop', 'gift', 'login_day', 'login_week', 'login_month', 'garra', 'arcade_week') or match_id is not null);

-- ---------------------------------------------------------------------------
-- Regras (internas)
-- ---------------------------------------------------------------------------
-- Hoje no horário de Brasília.
create function public.arcade_today()
returns date
language sql
stable
set search_path = ''
as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;
revoke execute on function public.arcade_today() from public, anon, authenticated;

-- CanchaCoins de uma run pela quantidade de gols (máximo 5; 3 runs de pênalti + 3 de falta = 30 CC por dia).
create function public.arcade_run_coins(p_goals integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when p_goals >= 12 then 5
    when p_goals >= 8 then 4
    when p_goals >= 5 then 3
    when p_goals >= 3 then 2
    when p_goals >= 1 then 1
    else 0
  end
$$;
revoke execute on function public.arcade_run_coins(integer) from public, anon, authenticated;

-- Garra: a de antes + 1 por dia em que jogou uma run que vale até o fim.
create or replace function public.garra_total(p_member uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select (
    select coalesce(sum(case p.tier when 'A' then 5 when 'B' then 3 when 'C' then 2 else 1 end), 0)::integer
    from public.packs p
    where p.member_id = p_member
      and p.source <> 'garra'
      and p.opened_at is not null
      and p.opened_at >= (public.login_launch_date()::timestamp at time zone 'America/Sao_Paulo')
  ) + (
    select count(distinct r.day)::integer
    from public.arcade_runs r
    where r.member_id = p_member and r.counts and r.ended_at is not null
  )
$$;
revoke execute on function public.garra_total(uuid) from public, anon, authenticated;

-- Objetivo da semana (segunda a domingo): 5 dias com run que vale = 1 pacote (faixa B) com uma épica garantida.
create function public.settle_arcade_week(p_member uuid, p_day date)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  week_start date := date_trunc('week', p_day)::date;
  played integer;
  new_pack uuid;
  epic_skin text;
  pack_month text;
begin
  select count(distinct r.day)::integer into played from public.arcade_runs r
   where r.member_id = p_member and r.counts and r.ended_at is not null
     and r.day between week_start and week_start + 6;
  if played < 5 then return; end if;

  new_pack := public.grant_reward_pack(p_member, 'arcade_week', to_char(week_start, 'IYYY-"w"IW'), 'B', 1,
    to_char(p_day, 'YYYY-MM'));
  if new_pack is null then return; end if;

  -- Épica garantida: se o sorteio trouxe comum ou rara, troca por uma épica do mesmo conjunto (o pacote ainda está lacrado).
  select p.month into pack_month from public.packs p where p.id = new_pack and p.rarity in ('comum', 'rara');
  if pack_month is not null then
    select s.skin into epic_skin from public.pack_sets s
     where s.month = pack_month and s.rarity = 'epica' order by random() limit 1;
    if epic_skin is not null then
      update public.packs set skin = epic_skin, rarity = 'epica' where id = new_pack;
    end if;
  end if;
end;
$$;
revoke execute on function public.settle_arcade_week(uuid, date) from public, anon, authenticated;

-- Fecha uma run: moedas (só se vale), Garra e objetivo da semana.
create function public.arcade_finish_run(p_run uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  run_row public.arcade_runs%rowtype;
begin
  update public.arcade_runs r
     set ended_at = now(),
         coins = case when r.counts then public.arcade_run_coins(r.goals) else 0 end
   where r.id = p_run and r.ended_at is null
  returning * into run_row;
  if run_row.id is null or not run_row.counts then return; end if;
  perform public.settle_arcade_week(run_row.member_id, run_row.day);
  perform public.settle_garra(run_row.member_id);
end;
$$;
revoke execute on function public.arcade_finish_run(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Funções do jogador
-- ---------------------------------------------------------------------------
-- Começa uma run. Uma run aberta e abandonada é fechada com o que tinha (sair no meio gasta a run).
-- Devolve se ela vale prêmio e quantas runs que valem ainda restam hoje desse tipo (contando esta).
create function public.arcade_start_run(target_group uuid, p_kind text)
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

  select count(*)::integer into used from public.arcade_runs r
   where r.member_id = me and r.day = today and r.kind = p_kind and r.counts;
  insert into public.arcade_runs (group_id, member_id, kind, day, counts)
  values (target_group, me, p_kind, today, used < 3)
  returning id into new_run;
  return query select new_run, used < 3, greatest(0, 3 - used);
end;
$$;
revoke execute on function public.arcade_start_run(uuid, text) from public, anon;
grant execute on function public.arcade_start_run(uuid, text) to authenticated;

-- Uma cobrança. O celular manda onde a bola cruzou a linha do gol (metros: x a partir do meio, y a partir do chão), a força
-- (0 a 1), se acertou o "perfeito", o efeito e o que a física dele viu (alvo, fora, trave, barreira). Errar por conta própria
-- é aceito como veio; no alvo, quem decide é o goleiro daqui.
create function public.arcade_kick(
  p_run uuid, p_seq integer, p_x real, p_y real, p_power real, p_perfect boolean, p_curve real, p_claim text
)
returns table (
  outcome text, keeper_x real, keeper_y real, kick_points integer,
  total_points integer, goals integer, lives integer, ended boolean, coins integer, next_phase integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  run_row public.arcade_runs%rowtype;
  phase integer;
  x real := greatest(-6, least(6, coalesce(p_x, 0)));
  y real := greatest(-1, least(5, coalesce(p_y, 0)));
  power real := greatest(0, least(1, coalesce(p_power, 0)));
  curve real := greatest(-1, least(1, coalesce(p_curve, 0)));
  strength real;
  ax real;
  is_corner boolean;
  guess_chance real;
  guessed boolean;
  saved boolean;
  result text;
  kx real;
  ky real;
  pts integer := 0;
begin
  if p_claim not in ('alvo', 'fora', 'trave', 'barreira') then raise exception 'invalid claim' using errcode = '22023'; end if;
  select * into run_row from public.arcade_runs r where r.id = p_run for update;
  if run_row.id is null or run_row.member_id is distinct from public.current_member_id(run_row.group_id) then
    raise exception 'not your run' using errcode = '42501';
  end if;
  if run_row.ended_at is not null then raise exception 'run ended' using errcode = '22023'; end if;
  if p_seq <> run_row.kicks + 1 then raise exception 'out of order' using errcode = '22023'; end if;
  -- Cada cobrança leva uns 3 s na tela (corrida, voo, rede): menos de 1,5 s entre duas é robô.
  if run_row.last_kick_at is not null and now() - run_row.last_kick_at < interval '1.5 seconds' then
    raise exception 'too fast' using errcode = '22023';
  end if;

  phase := run_row.goals + 1;
  strength := power + case when p_perfect then 0.15 else 0 end;
  ax := abs(x);

  if p_claim <> 'alvo' then
    result := p_claim;
  elsif ax > 3.66 + 0.11 or y > 2.44 + 0.11 or y < 0 then
    result := 'fora';
  elsif ax > 3.66 - 0.11 or y > 2.44 - 0.11 then
    result := 'trave';
  else
    -- Goleiro: adivinha o canto mais vezes conforme a run avança (35% → 65%); na falta ele vê a bola mais tarde.
    guess_chance := 0.35 + 0.30 * (least(phase, 8) - 1) / 7.0 - case when run_row.kind = 'falta' then 0.08 else 0 end;
    guessed := random() < guess_chance;
    is_corner := ax > 2.7 or y > 1.8;
    if ax <= 0.9 then
      -- No meio: ele fica e pega, a não ser que venha muito forte ou alto.
      saved := random() < case when y > 1.6 and strength >= 0.85 then 0.25 when strength >= 0.9 then 0.45 else 0.8 end;
    elsif guessed then
      saved := case
        when is_corner and strength >= 0.85 then random() < 0.15
        when is_corner and strength >= 0.7 then random() < 0.5
        else true
      end;
    else
      saved := strength < 0.45 and ax < 2.2 and random() < 0.7;
    end if;
    result := case when saved then 'defesa' else 'gol' end;
  end if;

  -- Para onde o goleiro voa (o celular anima isso): na defesa, na bola; no gol, longe dela.
  if result = 'defesa' then
    kx := x; ky := y;
  elsif result = 'gol' and guessed and ax > 0.9 then
    kx := sign(x) * greatest(0.9, ax - 0.6); ky := greatest(0.3, y - 0.3);
  elsif result = 'gol' then
    kx := case when ax <= 0.9 then (case when random() < 0.5 then -1 else 1 end) * 2.0 else -sign(x) * 2.0 end; ky := 0.8;
  else
    kx := (case when random() < 0.5 then -1 else 1 end) * 1.6; ky := 0.6;
  end if;

  if result = 'gol' then
    pts := 100 * phase
      + case when p_perfect then 50 else 0 end
      + round(50 * power)::integer
      + round(50 * greatest(0, least(1, (ax - 1) / 2.6)))::integer
      + case when run_row.kind = 'falta' and abs(curve) > 0.3 then 50 else 0 end;
    pts := round(pts * (1 + 0.25 * least(run_row.streak, 4)))::integer;
  end if;

  insert into public.arcade_kicks (run_id, seq, phase, aim_x, aim_y, power, perfect, curve, claim, outcome, keeper_x, keeper_y, points)
  values (p_run, p_seq, phase, x, y, power, coalesce(p_perfect, false), curve, p_claim, result, kx, ky, pts);

  update public.arcade_runs r set
    kicks = r.kicks + 1,
    last_kick_at = now(),
    goals = r.goals + case when result = 'gol' then 1 else 0 end,
    streak = case when result = 'gol' then r.streak + 1 else 0 end,
    lives = r.lives - case when result = 'gol' then 0 else 1 end,
    points = r.points + pts
  where r.id = p_run
  returning * into run_row;

  if run_row.lives = 0 or run_row.kicks >= 60 then
    perform public.arcade_finish_run(p_run);
    select * into run_row from public.arcade_runs r where r.id = p_run;
  end if;

  return query select result, kx, ky, pts, run_row.points, run_row.goals, run_row.lives,
    run_row.ended_at is not null, run_row.coins, run_row.goals + 1;
end;
$$;
revoke execute on function public.arcade_kick(uuid, integer, real, real, real, boolean, real, text) from public, anon;
grant execute on function public.arcade_kick(uuid, integer, real, real, real, boolean, real, text) to authenticated;

-- Resumo da página do Arcade: runs que valem restantes hoje, recorde de cada tipo, dias da semana e moedas de hoje.
create function public.get_my_arcade(target_group uuid)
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
  runs as (select r.* from public.arcade_runs r, me where r.member_id = me.id)
  select
    greatest(0, 3 - (select count(*) from runs where kind = 'penalti' and counts and day = public.arcade_today()))::integer,
    greatest(0, 3 - (select count(*) from runs where kind = 'falta' and counts and day = public.arcade_today()))::integer,
    coalesce((select max(points) from runs where kind = 'penalti' and counts), 0)::integer,
    coalesce((select max(points) from runs where kind = 'falta' and counts), 0)::integer,
    (select count(distinct day) from runs where counts and ended_at is not null
      and day between date_trunc('week', public.arcade_today())::date and date_trunc('week', public.arcade_today())::date + 6)::integer,
    coalesce((select sum(coins) from runs where day = public.arcade_today()), 0)::integer,
    coalesce((select sum(coins) from runs), 0)::integer
$$;
revoke execute on function public.get_my_arcade(uuid) from public, anon;
grant execute on function public.get_my_arcade(uuid) to authenticated;

-- Ranking da semana na pelada (Rei do Pênalti e Rei da Falta): a melhor run de cada jogador, só as que valem.
create function public.get_arcade_week_ranking(target_group uuid)
returns table (kind text, member_id uuid, best_points integer)
language sql
stable
security definer
set search_path = ''
as $$
  select r.kind, r.member_id, max(r.points)::integer
  from public.arcade_runs r
  where public.is_group_member(target_group)
    and r.group_id = target_group and r.counts and r.ended_at is not null and r.points > 0
    and r.day between date_trunc('week', public.arcade_today())::date and date_trunc('week', public.arcade_today())::date + 6
  group by r.kind, r.member_id
  order by r.kind, max(r.points) desc
$$;
revoke execute on function public.get_arcade_week_ranking(uuid) from public, anon;
grant execute on function public.get_arcade_week_ranking(uuid) to authenticated;
