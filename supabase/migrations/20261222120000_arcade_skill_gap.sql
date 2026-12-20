-- Cancha Arcade: mais moedas e mais diferença entre quem chuta bem e quem chuta mal (pedido do dono em 2026-12-20).
-- 1) Moedas por run ×5: 1–2 gols → 5, 3–4 → 10, 5–7 → 15, 8–11 → 20, 12+ → 25 (máx. 25 por run, 150 por dia).
--    Só vale para as runs que terminarem depois desta migration: as moedas das runs antigas já estão gravadas.
-- 2) Goleiro novo: força e perfeito contam separados. Forte e perfeito no canto quase sempre entra; meia força e perfeito,
--    o goleiro pega bem mais; forte sem perfeito desvia (no celular) e o goleiro pega mais. Na falta, o goleiro fica do lado
--    aberto (a barreira cobre o outro): chute no canto dele é bem mais defendido, e quem passa por cima da barreira é premiado.
--    O celular passa a mandar o quanto errou a faixa do perfeito (p_miss, 0 a 1) e de que lado está a bola (p_ball_x).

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

alter table public.arcade_kicks
  add column miss real,
  add column ball_x real;

-- Chance de defesa de um chute no alvo (sem o sorteio, para poder testar). Entradas já limitadas por arcade_kick.
--   p_kind 'penalti' | 'falta'; p_phase = gols da run + 1; x, y onde a bola cruza a linha (m); p_power 0–1;
--   p_perfect; p_miss 0–1 (0 = no meio da faixa; só conta sem perfeito); p_ball_x lado da bola na falta (null = não sabe).
create function public.arcade_save_chance(
  p_kind text, p_phase integer, x real, y real, p_power real, p_perfect boolean, p_miss real, p_ball_x real
)
returns table (guess real, save_guessed real, save_missed real)
language plpgsql
immutable
set search_path = ''
as $$
declare
  ax real := abs(x);
  corner boolean := ax > 2.4 or y > 1.8;
  strong boolean := p_power >= 0.8;
  mid boolean := p_power >= 0.55 and p_power < 0.8;
  miss real := case when p_perfect then 0 else greatest(0.3, least(1, coalesce(p_miss, 1))) end;
  keeper_side boolean;
  g real;
  sg real;
  sm real;
begin
  -- Quanto mais gols na run, mais o goleiro acerta o canto (40% → 65% no 8º gol).
  g := 0.40 + 0.25 * (least(p_phase, 8) - 1) / 7.0;

  if ax <= 0.9 then
    -- No meio: ele fica parado e pega, a não ser que venha muito forte e perfeito no alto.
    sg := case
      when p_perfect and strong and y > 1.6 then 0.2
      when p_perfect and strong then 0.45
      when strong then 0.7
      else 0.9
    end;
    return query select 1.0::real, sg, sg;
    return;
  end if;

  -- Acertou o canto que o goleiro escolheu.
  sg := case
    when p_perfect and strong then case when corner then 0.05 else 0.3 end
    when p_perfect and mid then case when corner then 0.55 else 0.8 end
    when strong then case when corner then 0.35 else 0.6 end + 0.3 * miss
    when mid then case when corner then 0.7 else 0.85 end + 0.1 * miss
    else 0.95
  end;
  -- Foi para o outro lado: só o reflexo, mais fácil contra bola lenta.
  sm := case
    when p_perfect and (strong or mid) then 0.0
    when strong then 0.08 * miss
    when mid then 0.15 + 0.1 * miss
    else case when ax < 2.2 then 0.7 else 0.4 end
  end;

  if p_kind = 'falta' then
    if p_ball_x is null then
      g := g - 0.08; -- celular antigo: a regra de antes (na falta ele vê a bola mais tarde)
    else
      -- O goleiro fica do lado aberto (oposto da bola); a barreira cobre o outro canto.
      keeper_side := sign(x) <> sign(case when p_ball_x = 0 then 1 else p_ball_x end);
      if keeper_side then
        -- O canto dele: está a um passo, e a bola de falta demora mais a chegar.
        g := least(0.95, g + 0.35);
        sg := least(0.98, sg + case when p_perfect and strong then 0.2 else 0.15 end);
        sm := least(0.9, sm + 0.25);
        if y < 0.6 and not (p_perfect and strong) then -- rasteiro no canto dele: basta ele cair
          sg := greatest(sg, 0.9); sm := greatest(sm, 0.7);
        end if;
      else
        -- Por cima ou pelo lado da barreira: ele tem que cruzar o gol inteiro.
        g := greatest(0.1, g - 0.25);
      end if;
    end if;
  end if;

  return query select g, least(1, sg)::real, least(1, sm)::real;
end;
$$;
revoke execute on function public.arcade_save_chance(text, integer, real, real, real, boolean, real, real) from public, anon, authenticated;

drop function public.arcade_kick(uuid, integer, real, real, real, boolean, real, text);

-- Uma cobrança. O celular manda onde a bola cruzou a linha do gol (metros: x a partir do meio, y a partir do chão), a força
-- (0 a 1), se acertou o "perfeito", o quanto errou a faixa, o efeito, o lado da bola (falta) e o que a física dele viu (alvo,
-- fora, trave, barreira). Errar por conta própria é aceito como veio; no alvo, quem decide é o goleiro daqui.
create function public.arcade_kick(
  p_run uuid, p_seq integer, p_x real, p_y real, p_power real, p_perfect boolean, p_curve real, p_claim text,
  p_miss real default null, p_ball_x real default null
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
  miss real := case when p_miss is null then null else greatest(0, least(1, p_miss)) end;
  ball_x real := case when p_ball_x is null then null else greatest(-20, least(20, p_ball_x)) end;
  ax real;
  chance record;
  guessed boolean := false;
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
  ax := abs(x);

  if p_claim <> 'alvo' then
    result := p_claim;
  elsif ax > 3.66 + 0.11 or y > 2.44 + 0.11 or y < 0 then
    result := 'fora';
  elsif ax > 3.66 - 0.11 or y > 2.44 - 0.11 then
    result := 'trave';
  else
    select * into chance from public.arcade_save_chance(
      run_row.kind, phase, x, y, power, coalesce(p_perfect, false), miss, case when run_row.kind = 'falta' then ball_x end
    );
    guessed := ax > 0.9 and random() < chance.guess;
    saved := random() < case when ax <= 0.9 or guessed then chance.save_guessed else chance.save_missed end;
    result := case when saved then 'defesa' else 'gol' end;
  end if;

  -- Para onde o goleiro voa (o celular anima isso): na defesa, na bola; no gol, longe dela.
  if result = 'defesa' then
    kx := x; ky := y;
  elsif result = 'gol' and guessed then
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

  insert into public.arcade_kicks (run_id, seq, phase, aim_x, aim_y, power, perfect, curve, claim, outcome, keeper_x, keeper_y, points, miss, ball_x)
  values (p_run, p_seq, phase, x, y, power, coalesce(p_perfect, false), curve, p_claim, result, kx, ky, pts, miss, ball_x);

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
revoke execute on function public.arcade_kick(uuid, integer, real, real, real, boolean, real, text, real, real) from public, anon;
grant execute on function public.arcade_kick(uuid, integer, real, real, real, boolean, real, text, real, real) to authenticated;
