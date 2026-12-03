-- Formatos de pelada (2026-12-03, pedido do dono do app; design em docs/superpowers/specs/2026-12-03-formatos-de-pelada-design.md).
-- Cada pelada joga futsal (5 por time), society (8) ou campo (11). As peladas que já existem continuam futsal.
-- Society e campo usam posições de campo; o banco já trata toda posição que não é 'GOL' como linha
-- (notas, OVR, prêmios e cartas), então nenhuma função muda.

alter table public.groups
  add column format text not null default 'futsal'
  constraint groups_format_check check (format in ('futsal', 'society', 'campo'));

comment on column public.groups.format is
  'Formato da pelada: futsal (5 por time, 1-2-1), society (8, 3-3-1) ou campo (11, 4-4-2). Define o sorteio, as posições e a mesa tática.';

-- Posições de society e campo (zagueiro, lateral, volante, meia, atacante). Valor novo em enum não mexe no que existe.
alter type public.player_position add value if not exists 'ZAG';
alter type public.player_position add value if not exists 'LAT';
alter type public.player_position add value if not exists 'VOL';
alter type public.player_position add value if not exists 'MEI';
alter type public.player_position add value if not exists 'ATA';
