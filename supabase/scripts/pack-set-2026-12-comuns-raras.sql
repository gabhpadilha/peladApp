-- Conjunto de pacotes de dezembro de 2026 (evento Destino): as 6 comuns e as 6 raras (2026-12-01).
-- Sem elas, o sorteio só via épicas e lendárias e todo pacote, até o Reserva, saía épico ou lendário.
-- Feitas em código (`prototipos/forja-runas.cjs`): cada raridade é um desenho só em 6 cores (coluna `design`).
-- Rodar no SQL Editor do Supabase (ou pela API de gerenciamento); pode rodar de novo sem duplicar.
insert into public.pack_sets (month, skin, design, rarity) values
  ('2026-12', 'forja', 'forja', 'comum'),
  ('2026-12', 'geada', 'forja', 'comum'),
  ('2026-12', 'brasa', 'forja', 'comum'),
  ('2026-12', 'ferro', 'forja', 'comum'),
  ('2026-12', 'bronze', 'forja', 'comum'),
  ('2026-12', 'sombra', 'forja', 'comum'),
  ('2026-12', 'runas', 'runas', 'rara'),
  ('2026-12', 'runasgelo', 'runas', 'rara'),
  ('2026-12', 'runasfogo', 'runas', 'rara'),
  ('2026-12', 'runasouro', 'runas', 'rara'),
  ('2026-12', 'runasarcanas', 'runas', 'rara'),
  ('2026-12', 'runasprata', 'runas', 'rara')
on conflict (month, skin) do nothing;

select rarity, count(*) from public.pack_sets where month = '2026-12' group by rarity order by rarity;
