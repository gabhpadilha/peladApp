-- Goleiro por tempo, não por sorteio (pedido do dono em 2026-12-20: "o máximo de skill gap possível, menos de sorte";
-- "ainda tá muito bufado o chute no canto do goleiro na falta").
-- Antes eram dois sorteios (adivinhou o lado? defendeu?). Agora é uma corrida: a bola leva p_t_ball segundos até a linha
-- (física do servidor do app); o goleiro precisa reagir e mergulhar até onde ela cruza. Defende se chega antes.
-- A sorte que sobra é uma faixa de ±0,03 s em volta do empate. Referências (decisoes.md do setor minigame): a bola chega
-- em ~0,5 s e o goleiro precisa de ~0,6 s para ir ao canto; no meio a velocidade não importa, nos cantos importa;
-- a barreira tapa a visão e atrasa a saída do goleiro.
--   Reação: pênalti 0,13 s (1º gol) a 0,08 s (8º); falta 0,25 a 0,19 s, + 0,08 s se a bola vem pelo lado da barreira e
--   + 0,025 s por metro além de 20 m. A nota da barra muda a leitura: chute mal batido é lido antes
--   (bom −0,10, normal −0,14, ruim −0,22 s; nunca abaixo de zero).
--   Mergulho: 4,6 m/s depois de 0,9 m de alcance; bola a até 0,45 m do corpo bate nele. A altura acima de 1 m pesa 1,5×.
--   Na falta, o goleiro fica a 0,5 m do meio, no lado aberto (o jogo também).

alter table public.arcade_kicks add column if not exists t_ball real;

drop function public.arcade_kick(uuid, uuid, integer, real, real, real, text, real, text, real, real);
drop function public.arcade_save_chance(text, integer, real, real, real, text, real);

create function public.arcade_keeper_home(p_kind text, p_spot integer)
returns real
language sql
immutable
set search_path = ''
as $$
  select case when p_kind = 'falta' and p_spot is not null
              then -sign(case when public.arcade_spot_x(p_spot) = 0 then 1 else public.arcade_spot_x(p_spot) end) * 0.5
              else 0 end::real
$$;
revoke execute on function public.arcade_keeper_home(text, integer) from public, anon, authenticated;

-- Distância do local da falta até o meio do gol (m), na ordem de SPOTS_FALTA do fisica.js.
create function public.arcade_spot_dist(p_spot integer)
returns real
language sql
immutable
set search_path = ''
as $$
  select (array[21.7, 20.0, 24.0, 20.6, 24.2]::real[])[p_spot + 1]
$$;
revoke execute on function public.arcade_spot_dist(integer) from public, anon, authenticated;

-- Chance de defesa de um chute no alvo (0 a 1). Sem sorteio, para poder testar.
--   p_phase = gols da run + 1; x, y onde a bola cruza a linha (m); p_t_ball segundos até lá; p_spot = local da falta.
create function public.arcade_save_chance(
  p_kind text, p_phase integer, x real, y real, p_t_ball real, p_grade text, p_spot integer
)
returns real
language plpgsql
immutable
set search_path = ''
as $$
declare
  is_fk boolean := p_kind = 'falta' and p_spot is not null;
  lv real := (least(greatest(p_phase, 1), 8) - 1) / 7.0;
  kx real := public.arcade_keeper_home(p_kind, p_spot);
  r real;
  d real;
  need real;
begin
  r := case when is_fk then 0.25 + (0.19 - 0.25) * lv else 0.13 + (0.08 - 0.13) * lv end
     + case p_grade when 'perfeito' then 0 when 'bom' then -0.10 when 'normal' then -0.14 else -0.22 end;
  if is_fk then
    r := r + case when sign(x) = sign(kx) then 0 else 0.08 end + 0.025 * (public.arcade_spot_dist(p_spot) - 20);
  end if;
  d := sqrt(power(x - kx, 2) + power(greatest(0, y - 1.0) * 1.5, 2) + power(greatest(0, 0.35 - y) * 0.6, 2));
  need := case when d <= 0.45 then 0
               else greatest(0, r) * least(1, (d - 0.45) / 0.4) + greatest(0, d - 0.9) / 4.6 end;
  return (1 / (1 + exp(-(coalesce(p_t_ball, 1) - need) / 0.03)))::real;
end;
$$;
revoke execute on function public.arcade_save_chance(text, integer, real, real, real, text, integer) from public, anon, authenticated;

create function public.arcade_kick(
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
    save_p := public.arcade_save_chance(run_row.kind, phase, x, y, p_t_ball, p_grade,
                                        case when run_row.kind = 'falta' then kick_spot end);
    saved := random() < save_p;
    result := case when saved then 'defesa' else 'gol' end;
  end if;

  -- Para onde o goleiro voa (o celular anima isso): na defesa, na bola; no gol, longe dela.
  -- No gol, ele vai na direção certa mas chega tarde (para antes da bola).
  k0 := public.arcade_keeper_home(run_row.kind, kick_spot);
  if result = 'defesa' then
    kx := x; ky := y;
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
