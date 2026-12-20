-- Cancha Arcade: mais moedas, goleiro com skill gap e o servidor calculando o chute (pedidos do dono em 2026-12-20).
-- 1) Moedas por run ×5: 1–2 gols → 5, 3–4 → 10, 5–7 → 15, 8–11 → 20, 12+ → 25 (máx. 25 por run, 150 por dia).
--    Só vale para as runs que terminarem depois desta migration: as moedas das runs antigas já estão gravadas.
-- 2) Anti-trapaça: o celular manda só os toques (mira, curva do gesto e o tempo de cada barra) para o servidor do app,
--    que calcula a força, a nota da barra (ruim, normal, bom, perfeito), o caminho da bola e a barreira com a mesma física
--    do jogo (public/arcade/jogo/fisica.js) e só então chama arcade_kick, que agora só aceita a chave secreta.
--    O banco sorteia o local de cada falta e onde o cursor do perfeito começa, e confere que o tempo dos toques cabe no tempo
--    que passou. Run com perfeito forte demais para uma pessoa (10+ chutes, 80%+ perfeitos com força) não paga nada.
-- 3) Goleiro novo: a chance de defesa sai da nota da barra, da força e de onde a bola passa (quanto mais longe do goleiro,
--    no ângulo ou no cantinho, mais difícil). Na falta ele fica do lado aberto: o canto dele é mais defendido e por cima da
--    barreira ele tem que cruzar o gol.

create or replace function public.arcade_run_coins(p_goals integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when p_goals >= 12 then 25
    when p_goals >= 8 then 20
    when p_goals >= 5 then 15
    when p_goals >= 3 then 10
    when p_goals >= 1 then 5
    else 0
  end
$$;
revoke execute on function public.arcade_run_coins(integer) from public, anon, authenticated;

alter table public.arcade_runs drop constraint arcade_runs_coins_check;
alter table public.arcade_runs add constraint arcade_runs_coins_check check (coins between 0 and 25);

-- Sorteados pelo banco para a próxima cobrança: local da falta (0 a 4, a lista SPOTS_FALTA de fisica.js) e onde o cursor
-- do perfeito começa (0 a 2). ready_at: quando a cobrança ficou pronta (o celular não pode ter levado mais tempo nos toques).
alter table public.arcade_runs
  add column next_spot integer not null default floor(random() * 5)::integer check (next_spot between 0 and 4),
  add column next_bar real not null default (random() * 2)::real check (next_bar >= 0 and next_bar < 2),
  add column ready_at timestamptz not null default now(),
  add column suspect boolean not null default false;

alter table public.arcade_kicks
  add column grade text check (grade in ('perfeito', 'bom', 'normal', 'ruim')),
  add column spot integer,
  add column t_pow real,
  add column t_perf real;

-- x do local de cada falta (o mesmo SPOTS_FALTA de fisica.js).
create function public.arcade_spot_x(p_spot integer)
returns real
language sql
immutable
set search_path = ''
as $$
  select (array[-5.5, 4.5, 0.8, -9, 7.5]::real[])[p_spot + 1]
$$;
revoke execute on function public.arcade_spot_x(integer) from public, anon, authenticated;

-- Chance de defesa de um chute no alvo, separada em: a chance de o goleiro ir para o lado certo (guess), a de defender quando
-- foi (save_guessed) e quando não foi (save_missed). Sem sorteio, para poder testar.
--   p_phase = gols da run + 1 (o goleiro acerta mais o lado conforme a run avança); x, y onde a bola cruza a linha (m);
--   p_grade = nota da barra; p_ball_x = lado da bola na falta (null no pênalti).
create function public.arcade_save_chance(
  p_kind text, p_phase integer, x real, y real, p_power real, p_grade text, p_ball_x real
)
returns table (guess real, save_guessed real, save_missed real)
language plpgsql
immutable
set search_path = ''
as $$
declare
  -- Quanto o chute "escapa" do goleiro (0 a 1), pela nota da barra: forte (80%+) e meia força (55%).
  e_strong real := case p_grade when 'perfeito' then 0.95 when 'bom' then 0.70 when 'normal' then 0.38 else 0.15 end;
  e_mid real := case p_grade when 'perfeito' then 0.85 when 'bom' then 0.50 when 'normal' then 0.28 else 0.10 end;
  e real;
  kx real := case when p_kind = 'falta' and p_ball_x is not null then -sign(case when p_ball_x = 0 then 1 else p_ball_x end) * 0.9 else 0 end;
  d real;
  q real;
  g real;
  sg real;
  sm real;
begin
  e := case
    when p_power >= 0.55 then e_mid + (e_strong - e_mid) * least(1, (p_power - 0.55) / 0.25)
    else e_mid * power(greatest(p_power, 0) / 0.55, 2)
  end;
  -- Onde a bola passa: distância do goleiro parado (no meio do gol, ou no lado aberto na falta), o alto pesa mais.
  d := sqrt(power(x - kx, 2) + power(greatest(0, y - 1.0) * 1.2, 2));
  q := greatest(0, least(1, (d - 0.9) / 2.6)); -- 0 = em cima dele, 1 = ângulo ou cantinho
  sg := 1 - e * (0.15 + 0.85 * power(q, 0.8));
  sm := power(1 - q, 2) * 0.85 + q * power(1 - e, 1.5) * 0.6;
  g := 0.40 + 0.25 * (least(p_phase, 8) - 1) / 7.0;

  if p_kind = 'falta' and p_ball_x is not null then
    if sign(x) = sign(kx) then
      -- O canto dele: está a um passo e a bola de falta demora mais a chegar.
      g := least(0.85, g + 0.25);
      if y < 0.6 and p_grade <> 'perfeito' then -- rasteiro no canto dele: basta cair
        sg := greatest(sg, 0.9); sm := greatest(sm, 0.8);
      end if;
    else
      -- Por cima ou pelo lado da barreira: ele tem que cruzar o gol inteiro.
      g := greatest(0.10, g - 0.25);
    end if;
  end if;

  return query select g::real, greatest(0, least(1, sg))::real, greatest(0, least(1, sm))::real;
end;
$$;
revoke execute on function public.arcade_save_chance(text, integer, real, real, real, text, real) from public, anon, authenticated;

-- Fecha uma run: moedas (só se vale e não é suspeita), Garra e objetivo da semana.
-- Suspeita: 10+ chutes com 80%+ de perfeitos com força (80%+). Para uma pessoa a faixa do perfeito forte é estreita e rápida.
create or replace function public.arcade_finish_run(p_run uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  run_row public.arcade_runs%rowtype;
  total integer;
  perfect_strong integer;
  is_suspect boolean;
begin
  select count(*)::integer, count(*) filter (where k.grade = 'perfeito' and k.power >= 0.8)::integer
    into total, perfect_strong
    from public.arcade_kicks k where k.run_id = p_run;
  is_suspect := total >= 10 and perfect_strong >= 0.8 * total;

  update public.arcade_runs r
     set ended_at = now(),
         suspect = is_suspect,
         points = case when is_suspect then 0 else r.points end,
         coins = case when r.counts and not is_suspect then public.arcade_run_coins(r.goals) else 0 end
   where r.id = p_run and r.ended_at is null
  returning * into run_row;
  if run_row.id is null or not run_row.counts or run_row.suspect then return; end if;
  perform public.settle_arcade_week(run_row.member_id, run_row.day);
  perform public.settle_garra(run_row.member_id);
end;
$$;
revoke execute on function public.arcade_finish_run(uuid) from public, anon, authenticated;

drop function public.arcade_kick(uuid, integer, real, real, real, boolean, real, text);

-- Uma cobrança, já calculada pelo servidor do app a partir dos toques (só com a chave secreta).
--   p_member: quem chutou (o servidor do app confere o login); p_x, p_y: onde a bola cruza a linha (física do servidor);
--   p_power, p_grade: força e nota da barra (dos toques); p_claim: o que a física viu (alvo, fora, trave, barreira);
--   p_t_pow, p_t_perf: segundos que cada barra correu até o toque (não pode passar do tempo real desde que ficou pronta).
create function public.arcade_kick(
  p_member uuid, p_run uuid, p_seq integer, p_x real, p_y real, p_power real, p_grade text, p_curve real, p_claim text,
  p_t_pow real, p_t_perf real
)
returns table (
  outcome text, keeper_x real, keeper_y real, kick_points integer,
  total_points integer, goals integer, lives integer, ended boolean, coins integer, next_phase integer,
  next_spot integer, next_bar real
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
  ax real;
  chance record;
  guessed boolean := false;
  saved boolean;
  result text;
  kx real;
  ky real;
  pts integer := 0;
  kick_spot integer;
begin
  if p_claim not in ('alvo', 'fora', 'trave', 'barreira') then raise exception 'invalid claim' using errcode = '22023'; end if;
  if p_grade not in ('perfeito', 'bom', 'normal', 'ruim') then raise exception 'invalid grade' using errcode = '22023'; end if;
  if p_t_pow is null or p_t_perf is null or p_t_pow < 0 or p_t_perf < 0 or p_t_pow > 120 or p_t_perf > 120 then
    raise exception 'invalid taps' using errcode = '22023';
  end if;
  select * into run_row from public.arcade_runs r where r.id = p_run for update;
  if run_row.id is null or run_row.member_id is distinct from p_member then
    raise exception 'not your run' using errcode = '42501';
  end if;
  if run_row.ended_at is not null then raise exception 'run ended' using errcode = '22023'; end if;
  if p_seq <> run_row.kicks + 1 then raise exception 'out of order' using errcode = '22023'; end if;
  -- Cada cobrança leva uns 3 s na tela (corrida, voo, rede): menos de 1,5 s entre duas é robô.
  if run_row.last_kick_at is not null and now() - run_row.last_kick_at < interval '1.5 seconds' then
    raise exception 'too fast' using errcode = '22023';
  end if;
  -- As barras correram p_t_pow + p_t_perf segundos: não dá para ter passado menos tempo desde que a cobrança ficou pronta.
  if extract(epoch from now() - run_row.ready_at) + 0.05 < p_t_pow + p_t_perf then
    raise exception 'too fast' using errcode = '22023';
  end if;

  phase := run_row.goals + 1;
  ax := abs(x);
  kick_spot := run_row.next_spot;

  if p_claim <> 'alvo' then
    result := p_claim;
  elsif ax > 3.66 + 0.11 or y > 2.44 + 0.11 or y < 0 then
    result := 'fora';
  elsif ax > 3.66 - 0.11 or y > 2.44 - 0.11 then
    result := 'trave';
  else
    select * into chance from public.arcade_save_chance(
      run_row.kind, phase, x, y, power, p_grade, case when run_row.kind = 'falta' then public.arcade_spot_x(kick_spot) end
    );
    guessed := random() < chance.guess;
    saved := random() < case when guessed then chance.save_guessed else chance.save_missed end;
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
      + case p_grade when 'perfeito' then 50 when 'bom' then 25 else 0 end
      + round(50 * power)::integer
      + round(50 * greatest(0, least(1, (ax - 1) / 2.6)))::integer
      + case when run_row.kind = 'falta' and abs(curve) > 0.3 then 50 else 0 end;
    pts := round(pts * (1 + 0.25 * least(run_row.streak, 4)))::integer;
  end if;

  insert into public.arcade_kicks (run_id, seq, phase, aim_x, aim_y, power, perfect, curve, claim, outcome, keeper_x, keeper_y, points,
                                   grade, spot, t_pow, t_perf)
  values (p_run, p_seq, phase, x, y, power, p_grade = 'perfeito', curve, p_claim, result, kx, ky, pts,
          p_grade, case when run_row.kind = 'falta' then kick_spot end, p_t_pow, p_t_perf);

  update public.arcade_runs r set
    kicks = r.kicks + 1,
    last_kick_at = now(),
    goals = r.goals + case when result = 'gol' then 1 else 0 end,
    streak = case when result = 'gol' then r.streak + 1 else 0 end,
    lives = r.lives - case when result = 'gol' then 0 else 1 end,
    points = r.points + pts,
    next_spot = floor(random() * 5)::integer,
    next_bar = (random() * 2)::real,
    ready_at = now()
  where r.id = p_run
  returning * into run_row;

  if run_row.lives = 0 or run_row.kicks >= 60 then
    perform public.arcade_finish_run(p_run);
    select * into run_row from public.arcade_runs r where r.id = p_run;
  end if;

  return query select result, kx, ky, pts, run_row.points, run_row.goals, run_row.lives,
    run_row.ended_at is not null, run_row.coins, run_row.goals + 1, run_row.next_spot, run_row.next_bar;
end;
$$;
revoke execute on function public.arcade_kick(uuid, uuid, integer, real, real, real, text, real, text, real, real) from public, anon, authenticated;
grant execute on function public.arcade_kick(uuid, uuid, integer, real, real, real, text, real, text, real, real) to service_role;

-- O que o servidor do app precisa para calcular a próxima cobrança (só com a chave secreta): de quem é a run, o tipo,
-- o local da falta e onde o cursor do perfeito começa.
create function public.arcade_run_setup(p_run uuid)
returns table (member_id uuid, kind text, next_spot integer, next_bar real, ended boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select r.member_id, r.kind, r.next_spot, r.next_bar, r.ended_at is not null from public.arcade_runs r where r.id = p_run
$$;
revoke execute on function public.arcade_run_setup(uuid) from public, anon, authenticated;
grant execute on function public.arcade_run_setup(uuid) to service_role;
