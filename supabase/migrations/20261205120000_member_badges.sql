-- Insígnias na carta (2026-12-05): o jogador escolhe até 3 dos seus prêmios para o arco em cima da carta, na ordem.
-- Quem não escolheu fica sem nenhuma. Leitura: todos da pelada (a carta aparece para todo mundo). Escrita: só pela função,
-- só o próprio jogador e só com prêmios dele.

create table public.member_badges (
  group_id uuid not null,
  member_id uuid not null,
  award_id uuid not null references public.awards (id) on delete cascade,
  slot smallint not null check (slot between 1 and 3),
  primary key (member_id, slot),
  unique (award_id),
  foreign key (group_id, member_id) references public.group_members (group_id, id) on delete cascade
);
create index member_badges_group_idx on public.member_badges (group_id);

alter table public.member_badges enable row level security;
revoke all on public.member_badges from anon, authenticated;
grant select on public.member_badges to authenticated;
create policy "member_badges_select" on public.member_badges
  for select to authenticated
  using (public.is_group_member(group_id));

-- Troca as insígnias da carta de uma vez (lista vazia tira todas). A ordem da lista é a do arco, da esquerda para a direita.
create function public.set_active_badges(target_member uuid, award_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group uuid;
  v_count integer := coalesce(cardinality(award_ids), 0);
begin
  select gm.group_id into v_group
  from public.group_members gm
  where gm.id = target_member and gm.user_id = (select auth.uid()) and gm.deactivated_at is null;
  if v_group is null then
    raise exception 'not_your_card' using errcode = '42501';
  end if;
  if v_count > 3 then
    raise exception 'too_many_badges' using errcode = '22023';
  end if;
  if (select count(distinct t.award) from unnest(award_ids) as t (award)) <> v_count or array_position(award_ids, null) is not null then
    raise exception 'invalid_badges' using errcode = '22023';
  end if;
  if exists (
    select 1 from unnest(award_ids) as t (award)
    where not exists (select 1 from public.awards a where a.id = t.award and a.member_id = target_member)
  ) then
    raise exception 'not_your_award' using errcode = '42501';
  end if;

  delete from public.member_badges where member_id = target_member;
  insert into public.member_badges (group_id, member_id, award_id, slot)
  select v_group, target_member, t.award, t.ord
  from unnest(award_ids) with ordinality as t (award, ord);
end;
$$;
revoke execute on function public.set_active_badges(uuid, uuid[]) from public, anon;
grant execute on function public.set_active_badges(uuid, uuid[]) to authenticated;
