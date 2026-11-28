-- Notificações no celular (2026-11-28, pedido do dono do app). Cada aparelho que ativou as notificações guarda aqui a
-- inscrição do navegador (Web Push). Cada um lê, grava e apaga só as próprias; o envio é feito pelo servidor com a chave
-- secreta (lib/push.ts), que apaga sozinho as inscrições que o navegador recusou (aparelho trocado, permissão tirada).

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique check (endpoint ~ '^https://'),
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;

create policy "push: lê as próprias" on public.push_subscriptions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "push: grava as próprias" on public.push_subscriptions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "push: apaga as próprias" on public.push_subscriptions
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, delete on public.push_subscriptions to authenticated;
