-- Pênalti no meio (pedido do dono em 2026-12-21: "nos pênaltis, todos os chutes no meio o goleiro tá defendendo";
-- "no futebol real, às vezes acontece de fazer o gol chutando no meio").
-- Antes o goleiro só reagia à bola, e chute a menos de 45 cm do corpo era sempre defesa. Agora, no chute no meio
-- (|x| ≤ 0,9 m), ele pode ter pulado para um canto antes do chute, como na vida real (em pênaltis de elite o goleiro
-- pula em cerca de 94% das vezes; Bar-Eli et al., 2007):
--   chance de pular antes = (70% no 1º gol → 40% no 8º) × nota da barra (perfeito 1, bom 0,85, normal 0,65, ruim 0,4:
--   chute mal batido é lido e o goleiro espera).
--   Pulou: gol. Ficou: defende como antes, menos o chute forte (voo ≤ 0,40 s), alto (≥ 1,5 m) e perfeito, que passa em 50%.
-- Os cantos não mudam (corrida de tempo da 20261223120000). O sorteio fica no arcade_kick; as duas funções abaixo são
-- sem sorteio, para poder testar.

create function public.arcade_keeper_commit_chance(p_phase integer, p_grade text)
returns real
language sql
immutable
set search_path = ''
as $$
  select ((0.70 - 0.30 * (least(greatest(p_phase, 1), 8) - 1) / 7.0)
          * case p_grade when 'perfeito' then 1 when 'bom' then 0.85 when 'normal' then 0.65 else 0.4 end)::real
$$;
revoke execute on function public.arcade_keeper_commit_chance(integer, text) from public, anon, authenticated;

create function public.arcade_penalty_center_save(
  p_phase integer, x real, y real, p_t_ball real, p_grade text, p_committed boolean
)
returns real
language sql
immutable
set search_path = ''
as $$
  select case
    when p_committed then 0
    when p_grade = 'perfeito' and coalesce(p_t_ball, 1) <= 0.40 and y >= 1.5
      then least(0.5, public.arcade_save_chance('penalti', p_phase, x, y, p_t_ball, p_grade, null))
    else public.arcade_save_chance('penalti', p_phase, x, y, p_t_ball, p_grade, null)
  end::real
$$;
revoke execute on function public.arcade_penalty_center_save(integer, real, real, real, text, boolean)
  from public, anon, authenticated;

create or replace function public.arcade_kick(
  p_member uuid, p_run uuid, p_seq integer, p_x real, p_y real, p_power real, p_grade text, p_curve real, p_claim text,
  p_t_pow real, p_t_perf real, p_t_ball real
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
  save_p real;
  k0 real;
  saved boolean;
  committed boolean := false;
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
  if p_t_ball is null or p_t_ball < 0.2 or p_t_ball > 3 then raise exception 'invalid flight' using errcode = '22023'; end if;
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
    if run_row.kind = 'penalti' and ax <= 0.9 then
      -- chute no meio: o goleiro pode ter pulado antes (aposta do batedor)
      committed := random() < public.arcade_keeper_commit_chance(phase, p_grade);
      save_p := public.arcade_penalty_center_save(phase, x, y, p_t_ball, p_grade, committed);
    else
      save_p := public.arcade_save_chance(run_row.kind, phase, x, y, p_t_ball, p_grade,
                                          case when run_row.kind = 'falta' then kick_spot end);
    end if;
    saved := random() < save_p;
    result := case when saved then 'defesa' else 'gol' end;
  end if;

  -- Para onde o goleiro voa (o celular anima isso): na defesa, na bola; no gol, longe dela.
  -- No gol, ele vai na direção certa mas chega tarde (para antes da bola).
  k0 := public.arcade_keeper_home(run_row.kind, kick_spot);
  if result = 'defesa' then
    kx := x; ky := y;
  elsif result = 'gol' and committed then
    kx := (case when random() < 0.5 then -1 else 1 end) * 2.2; ky := 0.7; -- pulou antes para um canto e a bola foi no meio
  elsif result = 'gol' then
    kx := k0 + (x - k0) * 0.72; ky := greatest(0.3, y * 0.75);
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
                                   grade, spot, t_pow, t_perf, t_ball)
  values (p_run, p_seq, phase, x, y, power, p_grade = 'perfeito', curve, p_claim, result, kx, ky, pts,
          p_grade, case when run_row.kind = 'falta' then kick_spot end, p_t_pow, p_t_perf, p_t_ball);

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
revoke execute on function public.arcade_kick(uuid, uuid, integer, real, real, real, text, real, text, real, real, real) from public, anon, authenticated;
grant execute on function public.arcade_kick(uuid, uuid, integer, real, real, real, text, real, text, real, real, real) to service_role;
