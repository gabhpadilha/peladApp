-- Jogadores FICTÍCIOS na pelada "Teste Society" (formato society, 8 por time) para conferir o sorteio 8 x 8 e a mesa no 3-3-1.
-- NÃO é migration: rode à mão (ou pela API de gerenciamento) depois de criar a pelada no /admin, e desfaça com
-- cleanup-test-society.sql. A pelada e o dono (Administrador, criado pelo /admin) não são tocados.
--
-- Cria 17 jogadores (2 goleiros e 15 de linha nas posições de society; e-mail seed.society.NN@peladapp.test, sem senha:
-- não fazem login; fora da Comunidade) e 1 rodada FECHADA 8 x 8 com reservas, notas e cartas, para as cartas terem OVR.
-- O dono não entra na rodada; ele cria a próxima pela tela e vê o sorteio com todo mundo.

do $seed$
declare
  roster constant jsonb := $json$[
    {"n": 1,  "nick": "Paredão",  "name": "Marcos Vinícius Teixeira", "pos": "GOL", "skill": [86, 80, 84, 78, 75, 70]},
    {"n": 2,  "nick": "Muralha",  "name": "Diego Ferreira Castro",    "pos": "GOL", "skill": [78, 74, 76, 70, 68, 64]},
    {"n": 3,  "nick": "Xerife",   "name": "Rafael Souza Lima",        "pos": "ZAG", "skill": [64, 58, 70, 56, 90, 86]},
    {"n": 4,  "nick": "Careca",   "name": "Fábio Martins Rocha",      "pos": "ZAG", "skill": [60, 56, 68, 54, 84, 82]},
    {"n": 5,  "nick": "Tanque",   "name": "Rodrigo Alves Pinto",      "pos": "ZAG", "skill": [58, 60, 62, 50, 80, 88]},
    {"n": 6,  "nick": "Foguete",  "name": "Bruno Henrique Alves",     "pos": "LAT", "skill": [92, 66, 78, 82, 72, 70]},
    {"n": 7,  "nick": "Juninho",  "name": "José Carlos Júnior",       "pos": "LAT", "skill": [86, 62, 74, 76, 70, 66]},
    {"n": 8,  "nick": "Baiano",   "name": "Lucas Oliveira Brito",     "pos": "LAT", "skill": [80, 60, 70, 72, 66, 72]},
    {"n": 9,  "nick": "Motor",    "name": "Gustavo Ribeiro Dias",     "pos": "VOL", "skill": [74, 66, 82, 70, 82, 84]},
    {"n": 10, "nick": "Cabeça",   "name": "Leandro Moura Silva",      "pos": "VOL", "skill": [68, 70, 84, 72, 76, 74]},
    {"n": 11, "nick": "Maestro",  "name": "André Luiz Campos",        "pos": "MEI", "skill": [78, 80, 92, 88, 56, 64]},
    {"n": 12, "nick": "Tiquinho", "name": "Thiago Costa Nunes",       "pos": "MEI", "skill": [84, 76, 86, 90, 52, 62]},
    {"n": 13, "nick": "Pelezinho","name": "Paulo Sérgio Mendes",      "pos": "MEI", "skill": [76, 72, 80, 84, 50, 60]},
    {"n": 14, "nick": "Artilheiro","name": "Felipe Gomes Araújo",     "pos": "ATA", "skill": [84, 92, 72, 84, 44, 76]},
    {"n": 15, "nick": "Matador",   "name": "Vinícius Rocha Barros",   "pos": "ATA", "skill": [80, 88, 68, 80, 46, 80]},
    {"n": 16, "nick": "Fominha",  "name": "Eduardo Lopes Freitas",    "pos": "ATA", "skill": [76, 80, 64, 78, 42, 70]},
    {"n": 17, "nick": "Zeca",     "name": "José Antônio Rocha",       "pos": "MEI", "skill": [60, 62, 66, 60, 54, 62]}
  ]$json$;
  played constant date := date '2026-11-26';

  grp uuid;
  org uuid;
  player jsonb;
  new_user uuid;
  new_member uuid;
  current_match uuid;
  next_round int;
begin
  select id into grp from public.groups where name_key = 'testesociety' and format = 'society';
  if grp is null then raise exception 'Crie no /admin a pelada "Teste Society" com o formato Society antes.'; end if;
  if exists (select 1 from auth.users where raw_user_meta_data ->> 'seed_group' = 'testesociety') then
    raise exception 'Já existem jogadores fictícios da "Teste Society". Rode cleanup-test-society.sql antes.';
  end if;
  select user_id into org from public.group_members where group_id = grp and role = 'organizer' order by joined_at limit 1;

  perform setseed(0.2026);

  create temp table seed_players (
    member_id uuid primary key, position public.player_position not null, skill int[] not null
  ) on commit drop;

  for player in select value from jsonb_array_elements(roster) loop
    new_user := gen_random_uuid();
    -- Tokens vazios (não NULL): o GoTrue quebra ao ler usuários com token NULL.
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      new_user, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'seed.society.' || lpad((player ->> 'n'), 2, '0') || '@peladapp.test', '', now(),
      '{"provider": "email", "providers": ["email"]}'::jsonb, '{"seed": true, "seed_group": "testesociety"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    update public.profiles set full_name = player ->> 'name' where id = new_user;
    insert into public.group_members (group_id, user_id, nickname, position, public_profile_at)
    values (grp, new_user, player ->> 'nick', (player ->> 'pos')::public.player_position, null)
    returning id into new_member;
    insert into seed_players values (new_member, (player ->> 'pos')::public.player_position,
      array(select jsonb_array_elements_text(player -> 'skill')::int));
  end loop;

  -- Uma rodada fechada 8 x 8: os 16 primeiros em campo (1 goleiro por time), o 17º de reserva.
  select coalesce(max(round), 0) + 1 into next_round from public.matches where group_id = grp;
  insert into public.matches (group_id, round, played_on, status, created_by, closed_at, ratings_unlocked_at)
  values (grp, next_round, played, 'open', org, null, now())
  returning id into current_match;

  insert into public.match_attendance (group_id, match_id, member_id, team, reserve)
  select grp, current_match, member_id,
    (case when position = 'GOL' then (row_number() over (partition by position = 'GOL' order by member_id) - 1) % 2 + 1
          else (row_number() over (partition by position = 'GOL' order by random()) - 1) % 2 + 1 end)::smallint,
    row_number() over (order by (position = 'GOL') desc, member_id) > 16
  from seed_players;

  -- Nota = habilidade/10 + fase do jogador + ruído, de 1 a 10; votação de 3 notas (cada par de atributos com o mesmo valor).
  with present as (select s.* from seed_players s),
  form as materialized (select member_id, (random() - 0.5) * 2.4 as shift from present),
  raw as (
    select e.member_id as evaluator, p.member_id as rated, p.position as pos_kind,
      greatest(1, least(10, round(p.skill[1] / 10.0 + f.shift + (random() - 0.5) * 1.6)))::smallint as s1,
      greatest(1, least(10, round(p.skill[3] / 10.0 + f.shift + (random() - 0.5) * 1.6)))::smallint as s3,
      greatest(1, least(10, round(p.skill[5] / 10.0 + f.shift + (random() - 0.5) * 1.6)))::smallint as s5
    from present e cross join present p join form f on f.member_id = p.member_id
    where e.member_id <> p.member_id
  )
  insert into public.evaluations (match_id, evaluator_id, player_id, vel, chu, pas, dri, def, fis, ref, ela, pos, sai, rep, pes)
  select current_match, evaluator, rated,
    case when pos_kind <> 'GOL' then s1 end, case when pos_kind <> 'GOL' then s1 end,
    case when pos_kind <> 'GOL' then s3 end, case when pos_kind <> 'GOL' then s3 end,
    case when pos_kind <> 'GOL' then s5 end, case when pos_kind <> 'GOL' then s5 end,
    case when pos_kind = 'GOL' then s1 end, case when pos_kind = 'GOL' then s1 end,
    case when pos_kind = 'GOL' then s3 end, case when pos_kind = 'GOL' then s3 end,
    case when pos_kind = 'GOL' then s5 end, case when pos_kind = 'GOL' then s5 end
  from raw;

  update public.matches set status = 'closed', closed_at = (played + 1)::timestamptz where id = current_match;
  perform public.compute_match_awards(current_match, 'temporal');

  raise notice 'Fictícios da "Teste Society" criados: 17 jogadores e 1 rodada fechada 8 x 8.';
end
$seed$;
