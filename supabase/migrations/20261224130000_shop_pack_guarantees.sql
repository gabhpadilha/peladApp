-- Pacotes da Loja mais fortes (decisão do dono do app em 2026-12-23): o Craque traz 3 skins com 1 épica (ou melhor) garantida e o
-- Destaque traz 2 com 1 rara (ou melhor) garantida. Pelada e Reserva seguem com 1 skin. Preços e chances por skin não mudam, e os
-- pacotes que não são da Loja (rodada, bônus, objetivos, Arcade) também não.

-- Sorteio de um pacote da Loja (interna): skins diferentes, da mais rara para a mais comum. Se a garantia não saiu na sorte, a skin
-- mais comum dá lugar a uma da raridade garantida (peso igual entre elas).
create function public.draw_shop_pack(p_month text, p_tier text)
returns table (item_position integer, skin text, rarity text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  pack_size integer := case p_tier when 'A' then 3 when 'B' then 2 else 1 end;
  floor_rarity text := case p_tier when 'A' then 'epica' when 'B' then 'rara' end;
  ranks constant jsonb := '{"comum": 1, "rara": 2, "epica": 3, "lendaria": 4}';
  floor_skin text;
begin
  drop table if exists pg_temp.shop_items;
  create temp table shop_items on commit drop as
    select d.item_position as pos, d.skin, d.rarity from public.draw_pack_multi(p_month, p_tier, pack_size) d;

  if floor_rarity is not null and not exists (
    select 1 from pg_temp.shop_items i where (ranks ->> i.rarity)::integer >= (ranks ->> floor_rarity)::integer
  ) then
    select s.skin into floor_skin from public.pack_sets s
     where s.month = p_month and s.rarity = floor_rarity
     order by random() limit 1;
    -- Conjunto sem a raridade garantida: não vende, para não cobrar por uma garantia que não existe.
    if floor_skin is null then
      raise exception 'conjunto do mês sem a raridade garantida' using errcode = 'PA042';
    end if;
    delete from pg_temp.shop_items i where i.pos = (select max(i2.pos) from pg_temp.shop_items i2);
    insert into pg_temp.shop_items (pos, skin, rarity) values (0, floor_skin, floor_rarity);
  end if;

  return query
    select (row_number() over (order by (ranks ->> i.rarity)::integer desc, i.skin))::integer, i.skin, i.rarity
    from pg_temp.shop_items i;
end;
$$;
revoke execute on function public.draw_shop_pack(text, text) from public, anon, authenticated;

-- shop_buy_pack: o mesmo de 20261111120000_shop_packs.sql, com o sorteio de draw_shop_pack e as skins em pack_items.
create or replace function public.shop_buy_pack(buyer uuid, target_tier text, target_price integer, earned_gross integer)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  buyer_row public.group_members;
  pack_month text := to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM');
  spent integer;
  odds_json jsonb;
  new_id uuid;
begin
  if target_tier is null or target_tier not in ('A', 'B', 'C', 'D') or target_price is null or target_price <= 0 then
    raise exception 'pacote inválido' using errcode = 'PA043';
  end if;
  select * into buyer_row from public.group_members where id = buyer for update;
  if buyer_row.id is null or buyer_row.deactivated_at is not null then
    raise exception 'jogador inativo' using errcode = 'PA020';
  end if;
  if exists (select 1 from public.groups g where g.id = buyer_row.group_id and g.suspended_at is not null) then
    raise exception 'pelada suspensa' using errcode = 'PA009';
  end if;

  select coalesce((select sum(cp.price) from public.card_skin_purchases cp where cp.member_id = buyer), 0)
       + coalesce((select sum(p.price) from public.packs p where p.member_id = buyer and p.source = 'shop'), 0)
    into spent;
  if earned_gross - spent < target_price then
    raise exception 'saldo insuficiente' using errcode = 'PA031';
  end if;

  -- Chance de cada raridade por skin sorteada (a garantia fica por fora).
  select jsonb_object_agg(r.rarity, round(100 * r.weight / r.total, 1)) into odds_json from (
    select o.rarity, o.weight, sum(o.weight) over () as total
    from public.pack_tier_odds o
    where o.tier = target_tier
      and exists (select 1 from public.pack_sets s where s.month = pack_month and s.rarity = o.rarity)
  ) r;
  if odds_json is null then
    raise exception 'sem conjunto de pacotes para o mês' using errcode = 'PA042';
  end if;

  drop table if exists pg_temp.shop_draw;
  create temp table shop_draw on commit drop as select * from public.draw_shop_pack(pack_month, target_tier);

  insert into public.packs (group_id, member_id, match_id, month, tier, rarity, skin, odds, source, price, size)
  select buyer_row.group_id, buyer, null, pack_month, target_tier, i.rarity, i.skin, odds_json, 'shop', target_price,
    (select count(*)::integer from pg_temp.shop_draw)
  from pg_temp.shop_draw i where i.item_position = 1
  returning id into new_id;

  if (select count(*) from pg_temp.shop_draw) > 1 then
    insert into public.pack_items (pack_id, position, skin, rarity)
    select new_id, i.item_position, i.skin, i.rarity from pg_temp.shop_draw i;
  end if;
  return new_id;
end;
$$;
revoke execute on function public.shop_buy_pack(uuid, text, integer, integer) from public, anon, authenticated;
