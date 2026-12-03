-- Desfaz seed-test-society.sql: apaga as rodadas da pelada "Teste Society" (com notas e cartas, em cascata) e os jogadores
-- fictícios dela. A pelada e o dono criados pelo /admin ficam (apague a pelada pelo /admin, se quiser).
delete from public.matches where group_id = (select id from public.groups where name_key = 'testesociety');
delete from auth.users where raw_user_meta_data ->> 'seed_group' = 'testesociety';
