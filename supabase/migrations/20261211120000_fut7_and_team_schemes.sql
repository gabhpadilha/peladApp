-- Fut 7 e esquema escolhido na mesa tática (2026-12-11, pedido do dono do app para a FUT TERÇA EXPRESSO, que joga 6 na linha e 1 no gol).
-- 1) Formato novo `fut7` (7 por time; posições de campo; o banco já trata toda posição que não é 'GOL' como linha, então nenhuma
--    função de nota, OVR ou prêmio muda).
-- 2) Esquema de cada time na rodada (`2-3-1`, `3-2-1`...), escolhido pelo organizador na mesa tática. `null` = o padrão do formato.
--    Só muda o desenho da mesa: sorteio, notas e prêmios não leem essas colunas. Quem pode editar é a policy de update de `matches`
--    (só o organizador da pelada); o app confere se o esquema vale para o formato.

alter table public.groups drop constraint groups_format_check;
alter table public.groups
  add constraint groups_format_check check (format in ('futsal', 'fut7', 'society', 'campo'));
comment on column public.groups.format is
  'Formato da pelada: futsal (5 por time, 1-2-1), fut7 (7, 2-3-1 e outros na mesa), society (8, 3-3-1) ou campo (11, 4-4-2). Define o sorteio, as posições e a mesa tática.';

alter table public.matches
  add column scheme_team_1 text constraint matches_scheme_team_1_check check (scheme_team_1 ~ '^[1-5]-[1-5]-[1-5]$'),
  add column scheme_team_2 text constraint matches_scheme_team_2_check check (scheme_team_2 ~ '^[1-5]-[1-5]-[1-5]$');
comment on column public.matches.scheme_team_1 is 'Esquema do time Branco na mesa tática (ex.: 2-3-1); null = o padrão do formato.';
comment on column public.matches.scheme_team_2 is 'Esquema do time Preto na mesa tática (ex.: 3-2-1); null = o padrão do formato.';
