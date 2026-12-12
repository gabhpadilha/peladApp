-- Limites de uso (revisão de segurança de 2026-12-12, pedido do dono do app).
-- Guarda só eventos recentes (no máximo 2 dias), com a chave já embaralhada pelo servidor (hash do usuário ou do IP):
-- nada de IP nem usuário em texto puro. Só a chave secreta (service_role) usa; o jogador não lê nem grava.
-- Usos: tentativas erradas de login (por usuário e por IP), recorte de foto por conta e lembrete de nota por rodada.

create table public.rate_limit_events (
  id bigint generated always as identity primary key,
  bucket text not null check (char_length(bucket) between 1 and 40),
  key text not null check (char_length(key) between 1 and 128),
  created_at timestamptz not null default now()
);

create index rate_limit_events_bucket_key_created_idx on public.rate_limit_events (bucket, key, created_at);
create index rate_limit_events_created_idx on public.rate_limit_events (created_at);

alter table public.rate_limit_events enable row level security;
-- Sem policies: com RLS ligado e sem policy, anon e authenticated não veem nem gravam nada.
revoke all on public.rate_limit_events from public, anon, authenticated;

-- Quantos eventos (bucket, key) houve nos últimos `window_seconds`.
create function public.rate_limit_count(p_bucket text, p_key text, p_window_seconds integer)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.rate_limit_events
  where bucket = p_bucket
    and key = p_key
    and created_at > now() - make_interval(secs => p_window_seconds);
$$;

-- Registra um evento (ex.: senha errada) e apaga o que passou de 2 dias.
create function public.rate_limit_record(p_bucket text, p_key text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.rate_limit_events where created_at < now() - interval '2 days';
  insert into public.rate_limit_events (bucket, key) values (p_bucket, p_key);
end;
$$;

-- Apaga os eventos de (bucket, key): login certo zera as tentativas erradas daquele usuário.
create function public.rate_limit_clear(p_bucket text, p_key text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.rate_limit_events where bucket = p_bucket and key = p_key;
$$;

-- Usa uma vaga se ainda houver: devolve true e registra; sem vaga, devolve false e não registra.
-- A trava por (bucket, key) impede que dois pedidos ao mesmo tempo passem do limite.
create function public.rate_limit_take(p_bucket text, p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_bucket || ':' || p_key, 0));
  if public.rate_limit_count(p_bucket, p_key, p_window_seconds) >= p_limit then
    return false;
  end if;
  perform public.rate_limit_record(p_bucket, p_key);
  return true;
end;
$$;

revoke execute on function public.rate_limit_count(text, text, integer) from public, anon, authenticated;
revoke execute on function public.rate_limit_record(text, text) from public, anon, authenticated;
revoke execute on function public.rate_limit_clear(text, text) from public, anon, authenticated;
revoke execute on function public.rate_limit_take(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_count(text, text, integer) to service_role;
grant execute on function public.rate_limit_record(text, text) to service_role;
grant execute on function public.rate_limit_clear(text, text) to service_role;
grant execute on function public.rate_limit_take(text, text, integer, integer) to service_role;
