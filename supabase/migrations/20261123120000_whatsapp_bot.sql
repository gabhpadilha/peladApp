-- Bot do WhatsApp para votar (2026-11-28, pedido do dono do app: "para os mais preguiçosos"). API oficial da Meta
-- (WhatsApp Cloud API), sem risco de bloqueio. Pelo WhatsApp só os gols e uma nota geral por colega (a votação rápida);
-- o Gol da Rodada fica só no app. O servidor fala com o banco pela chave secreta (lib/whatsapp/*): nenhuma tabela daqui
-- é lida ou gravada pelo navegador, a não ser o próprio vínculo (leitura).
--
-- Custo: só o que o bot ENVIA é cobrado, e as 1.000 primeiras mensagens do mês por número são grátis. Por isso o bot
-- responde o mínimo (4 mensagens por votação) e `whatsapp_reserve_message` para tudo ao chegar no teto do mês.

-- Número de WhatsApp ligado a cada conta (um número, uma conta).
create table public.whatsapp_links (
  user_id uuid primary key references auth.users (id) on delete cascade,
  phone text not null unique check (phone ~ '^[0-9]{10,15}$'),
  linked_at timestamptz not null default now()
);
alter table public.whatsapp_links enable row level security;
create policy "whatsapp: lê o próprio vínculo" on public.whatsapp_links
  for select to authenticated using (user_id = (select auth.uid()));
grant select on public.whatsapp_links to authenticated;

-- Código de vínculo que o app mostra em Eu ("CANCHA 123456"), válido por 30 minutos.
create table public.whatsapp_link_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code text not null unique check (code ~ '^[0-9]{6}$'),
  expires_at timestamptz not null
);
alter table public.whatsapp_link_codes enable row level security;

-- A conversa de votação de cada número (uma por vez).
create table public.whatsapp_sessions (
  phone text primary key,
  match_id uuid not null references public.matches (id) on delete cascade,
  member_id uuid not null references public.group_members (id) on delete cascade,
  step text not null check (step in ('goals', 'notes', 'confirm')),
  goals smallint check (goals between 0 and 15),
  target_ids uuid[] not null default '{}',
  scores smallint[] not null default '{}',
  attempts smallint not null default 0,
  redo_used boolean not null default false,
  bot_messages smallint not null default 0,
  muted_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.whatsapp_sessions enable row level security;

-- Avisos que só saem uma vez por dia por número ("número não ligado", "nada para votar"...).
create table public.whatsapp_notices (
  phone text not null,
  day date not null,
  kind text not null,
  primary key (phone, day, kind)
);
alter table public.whatsapp_notices enable row level security;

-- Mensagens enviadas no mês (todas as peladas: a cota grátis é por número do bot).
create table public.whatsapp_usage (
  month text primary key check (month ~ '^[0-9]{4}-[0-9]{2}$'),
  sent integer not null default 0
);
alter table public.whatsapp_usage enable row level security;

-- Reserva uma mensagem do mês: soma 1 e devolve verdadeiro só se ainda estiver abaixo do teto (atômico).
create function public.whatsapp_reserve_message(cap integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_month text := to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM');
  reserved integer;
begin
  insert into public.whatsapp_usage (month, sent) values (current_month, 0) on conflict (month) do nothing;
  update public.whatsapp_usage set sent = sent + 1
  where month = current_month and sent < cap
  returning sent into reserved;
  return reserved is not null;
end;
$$;

-- Estilo da carta de cada presente (para espalhar a nota geral pelas 3 estatísticas, como a votação rápida do app):
-- média de cada atributo nas últimas 5 rodadas fechadas avaliadas, na posição do cadastro, escala 0-99. É uma
-- aproximação da carta do app (sem o bônus dos gols e o desconto de quem não votou), suficiente para o formato.
create function public.bot_card_styles(target_match uuid)
returns table (
  member_id uuid,
  is_goalkeeper boolean,
  vel numeric, chu numeric, pas numeric, dri numeric, def numeric, fis numeric,
  ref numeric, ela numeric, pos numeric, sai numeric, rep numeric, pes numeric
)
language sql
stable
security definer
set search_path = ''
as $$
  with present as (
    select a.member_id, m.group_id, gm.position = 'GOL' as is_goalkeeper
    from public.match_attendance a
    join public.matches m on m.id = a.match_id
    join public.group_members gm on gm.id = a.member_id
    where a.match_id = target_match
  ),
  per_round as (
    select c.player_id, c.match_id, mt.round,
      avg(c.vel) as vel, avg(c.chu) as chu, avg(c.pas) as pas, avg(c.dri) as dri, avg(c.def) as def, avg(c.fis) as fis,
      avg(c.ref) as ref, avg(c.ela) as ela, avg(c.pos) as pos, avg(c.sai) as sai, avg(c.rep) as rep, avg(c.pes) as pes
    from present p
    cross join lateral public.counted_evaluations(p.group_id) c
    join public.matches mt on mt.id = c.match_id
    where c.player_id = p.member_id and c.counted and not c.off_position and mt.status = 'closed'
    group by c.player_id, c.match_id, mt.round
  ),
  windowed as (
    select *, row_number() over (partition by player_id order by round desc) as recent
    from per_round
  )
  select p.member_id, p.is_goalkeeper,
    avg(w.vel) * 10, avg(w.chu) * 10, avg(w.pas) * 10, avg(w.dri) * 10, avg(w.def) * 10, avg(w.fis) * 10,
    avg(w.ref) * 10, avg(w.ela) * 10, avg(w.pos) * 10, avg(w.sai) * 10, avg(w.rep) * 10, avg(w.pes) * 10
  from present p
  left join windowed w on w.player_id = p.member_id and w.recent <= 5
  group by p.member_id, p.is_goalkeeper;
$$;

-- Envio de uma votação pelo bot: os gols do eleitor e as notas (já espalhadas pelo servidor), numa transação só.
-- Confere o que a política de envio do app confere: rodada aberta, eleitor presente e ativo, nota para todos os outros.
-- `scores`: [{"player_id": "...", "vel": 7, "chu": 7, ...}] com os 6 atributos do papel de cada um.
create function public.whatsapp_submit(target_match uuid, voter uuid, goal_count integer, scores jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_group uuid;
  current_status public.match_status;
  previous smallint;
  others_count integer;
  inserted integer;
begin
  select group_id, status into target_group, current_status from public.matches where id = target_match;
  if target_group is null or current_status <> 'open' then
    raise exception 'round is not open';
  end if;
  if not exists (
    select 1 from public.match_attendance a join public.group_members gm on gm.id = a.member_id
    where a.match_id = target_match and a.member_id = voter and gm.deactivated_at is null
  ) then
    raise exception 'only active players of this round can vote';
  end if;
  if goal_count is null or goal_count < 0 or goal_count > 15 then
    raise exception 'goals must be between 0 and 15';
  end if;

  -- Gols (mesma regra de `report_goals`: mesmo número não muda nada; número novo apaga as confirmações).
  select goals into previous from public.match_goals where match_id = target_match and member_id = voter;
  if previous is distinct from goal_count::smallint then
    insert into public.match_goals (group_id, match_id, member_id, goals, reported_by)
    values (target_group, target_match, voter, goal_count, voter)
    on conflict (match_id, member_id) do update
      set goals = excluded.goals, reported_by = excluded.reported_by, updated_at = now();
    delete from public.match_goal_confirmations where match_id = target_match and member_id = voter;
  end if;

  insert into public.evaluations (match_id, evaluator_id, player_id, vel, chu, pas, dri, def, fis, ref, ela, pos, sai, rep, pes)
  select target_match, voter, (s ->> 'player_id')::uuid,
    (s ->> 'vel')::smallint, (s ->> 'chu')::smallint, (s ->> 'pas')::smallint, (s ->> 'dri')::smallint,
    (s ->> 'def')::smallint, (s ->> 'fis')::smallint, (s ->> 'ref')::smallint, (s ->> 'ela')::smallint,
    (s ->> 'pos')::smallint, (s ->> 'sai')::smallint, (s ->> 'rep')::smallint, (s ->> 'pes')::smallint
  from jsonb_array_elements(scores) s;
  get diagnostics inserted = row_count;

  -- Envio só completo, como no app: nota para todos os outros presentes.
  select count(*) - 1 into others_count from public.match_attendance where match_id = target_match;
  if (select count(*) from public.evaluations where match_id = target_match and evaluator_id = voter) < others_count then
    raise exception 'ratings are incomplete';
  end if;
  return inserted;
end;
$$;

revoke execute on function public.whatsapp_reserve_message(integer) from public, anon, authenticated;
revoke execute on function public.bot_card_styles(uuid) from public, anon, authenticated;
revoke execute on function public.whatsapp_submit(uuid, uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.whatsapp_reserve_message(integer) to service_role;
grant execute on function public.bot_card_styles(uuid) to service_role;
grant execute on function public.whatsapp_submit(uuid, uuid, integer, jsonb) to service_role;
grant select, insert, update, delete on
  public.whatsapp_links, public.whatsapp_link_codes, public.whatsapp_sessions, public.whatsapp_notices, public.whatsapp_usage
  to service_role;
