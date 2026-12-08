# Rodada: prêmios e premiação

Quem ganha cada prêmio e como a premiação mostra. Quanto XP, CanchaCoins e pontos cada prêmio dá: `setor-economia`. Visual das insígnias: `setor-cartas`. Prêmios que saíram do jogo e regras antigas: histórico no fim do `decisoes.md`. Índice em `conhecimento.md`.
Faxina de 2026-12-06: o conhecimento foi dividido por assunto e o histórico ("antes era...", prêmios que saíram, telas que saíram) foi para o fim do `decisoes.md`.
Decisões novas vão para `decisoes.md`; quando uma delas mudar algo daqui, corrija aqui também.

## Prêmios em jogo (`AWARD_KINDS` em `types/award.ts`)

Fechar a rodada = **`close_match(rodada, tema)`**, que fecha e chama `compute_match_awards` na mesma transação. As **notas decidem** os prêmios (decisão do dono do app em 2026-10-21: "menos votação, menos maçante"); por voto fica só o Gol da Rodada.

- **Melhor Jogador** (`craque`, chave antiga): maior nota da rodada **entre todos, linha ou gol** (desde 2026-10-23).
- **Melhor Goleiro** (`goleiro`): maior nota de quem jogou no gol.
- **Um prêmio por estatística da carta, só linha** (desde 2026-10-29, migration `20261029120100`): **Melhor Atacante** (`atacante`, maior Ataque), **Mais Criativo** (`criativo`, maior Criação) e **Melhor Defensor** (`defensor`, maior Defesa). A insígnia mostra a média que decidiu ("CRI 7,7", "nota 8,2"; `STAT_AWARD_SOURCES`).
- **Bola Murcha** (`bola_murcha`): **menor** nota da rodada **entre todos, linha ou gol**, nas rodadas jogadas depois de 26/11/2026 (migration `20261204130000`; antes, só a linha). É a zoeira: sem bônus.
- **Goleador da Rodada** (`goleador`): mais gols confirmados, mínimo 1, empate leva todos, `awards.votes` = gols (ver `conhecimento-gols.md`).
- **Gol da Rodada** (`gol`, chave antiga): o único por voto. Uma tela na votação, opcional, "Ninguém" é o padrão, ninguém vota em si. Votos em `round_votes` (anônimos: cada um só lê os próprios; só presentes, sem votar em si, só com rodada `open`; upsert permitido); `guard_round_vote` só aceita voto em `gol`.
- **Time do Mês** (`jogador_do_mes`, nome antigo que ficou no banco; na UI "Time do Mês"; nunca votado; decisão do dono do app em 2026-10-21): no mesmo `compute_match_awards`, só quando a rodada é da **última quinta-feira do mês** (`played_on` é quinta e +7 dias já é outro mês). Desde 2026-11-02, **os 5 primeiros do ranking de pontos do mês** (linha e gol juntos, empate na última vaga leva todos, só jogadores ativos com pontos; `votes` = os pontos do mês e `score` nulo; migration `20261102130000`). Sem jogo na última quinta, o mês fica sem. Vale mesmo para quem não jogou a última quinta. Continua com 5 em qualquer formato de pelada (2026-12-03).
- **Campeão do Mês** (`campeao_do_mes`, 2026-11-02): quem vence o ranking de pontos do mês (a primeira, a de novembro de 2026). Concedida ao fechar a rodada da **última quinta** do mês, junto com o Time do Mês (`compute_match_awards`, migrations `20261102120000` e `20261102120100`, espelhando `lib/ranking-points.ts`): **empate no primeiro lugar leva todos** (decisão do dono do app), só jogadores ativos e com pontos; `votes` = os pontos do mês, `score` nulo.
- **Mínimo e empate:** os prêmios das notas pedem **pelo menos 3 notas recebidas** na rodada (`awards.votes` conta todas as recebidas; `score` = a média que decidiu). Empate: todos ganham, com o desempate abaixo. Um jogador pode ganhar mais de um prêmio na rodada.
- **Desempate das premiações individuais** (migration `20261108130000`, rodadas a partir de 2026-11-08): empate na nota → maior OVR geral → maior média de todas as notas → todos ganham; Bola Murcha inverso; pacotes seguem com "empate igual". Testes: `supabase/tests/awards-tiebreak/tiebreak.mjs`.
- **Quem concorre** vai pela **posição em que jogou na rodada** (ver "Jogou no gol" em `conhecimento-ovr.md`): Melhor Jogador e Bola Murcha todos; Melhor Goleiro só quem jogou no gol; os das estatísticas só linha (espelhado em `canReceiveVote` de `types/award.ts`).
- A **punição de −2** de quem não vota entra na nota que decide os prêmios (ver `conhecimento-notas.md`).

## A insígnia e a carta congelada

- As cartas vão para `awards` (foto congelada: posição, OVR e atributos em jsonb, **+1 em cada atributo e no OVR**, como o Team of the Week da EA FC, teto 99, menos Bola Murcha e Fominha). Desde as rodadas de 2026-11-02, o prêmio da rodada mostra o desempenho daquela rodada ("Carta da rodada nos prêmios" em `conhecimento-ovr.md`).
- Desde 2026-12-05 o prêmio aparece como **insígnia**: a carta é o escudo do jogador e a insígnia é a estrela do título, acima da carta (o jogador escolhe até 3 para o arco; `member_badges`, migration `20261205120000`). Visual no `setor-cartas`.
- A conta do OVR na função espelha `lib/ovr.ts`, e o bônus espelha `lib/award-bonus.ts` (prévia da home): mudou um, mude o outro. `award_card_value` usa CASE porque `least()` ignora NULL (viraria 99). Ninguém insere em `awards` direto. Ícones em `components/award-icons.ts` (Time do Mês: coroa).
- **Temas:** os prêmios vestem o evento do mês da rodada (`lib/card-themes.ts`: outubro Halloween, 01/10 a 30/10; novembro **Toró**, chave `temporal`, 31/10 a 30/11; dezembro **Natal**, `natal`, 01/12 a 31/12), menos Time do Mês, Campeão do Mês e Bola Murcha (`hasSeasonalTheme`). As ganhas num mês ficam gravadas com o tema dele.

## Premiação (`/rodadas/[matchId]/vencedores`)

- Ao fechar a rodada, a home de cada um mostra o card **"Confira os vencedores"** (palco com cortina e troféu e o botão **"Revelar os vencedores"**, desde 2026-12-04; ver `setor-interface/decisoes.md`) até ele ver a premiação (`award_reveals`: cada um só lê e grava a própria linha, em rodada fechada). Dá para rever pela lista de rodadas e pela última rodada na home.
- **Ordem** (`buildSteps` em `winners-reveal.tsx`): cortina (`reveal-curtain.tsx`) → cada destaque **no seu pedestal, um por vez**, com a insígnia daquele prêmio cravada acima da carta (`reveal-star.tsx`, decisão de 2026-12-05) → Time da Semana em campo (só nas rodadas antigas que têm) → **Time do Mês** em campo no 1-2-1 (`reveal-team.tsx`, só na última quinta) → **Campeão do Mês** → **Melhor Jogador** (por enquanto a mesma cena; vai ganhar uma cena nova no Blender) → **zoeira**: a Bola Murcha fecha a noite (`RevealZoeira`; pedido do dono do app em 2026-11-11: abrir com ela quebrava o clima) → **classificação da rodada** (`reveal-ranking.tsx`) → **"Sua rodada"** → **quadro de honra** (`reveal-summary.tsx`: insígnia, título, quem ganhou e o resultado; o Melhor Jogador e o Campeão do Mês abrem maiores, a zoeira fecha separada; tocar numa insígnia abre ela grande, `BadgeDetailButton`).
- O botão anuncia o que vem (`nextLabel`: "E o <prêmio>…", "E o Time da Semana…", "E o Time do Mês…", "E a zoeira da rodada…", "Ver a classificação", "Ver a sua rodada").
- **"Sua rodada"** (`RevealRewards`: a carta atual, "Sua nota", "Seu OVR 74 → 76 ▲2" com aviso de troca de faixa, +XP em lima e +CC em âmbar, "Subiu para o nível N!", barra do nível andando, "De onde veio o XP e as CanchaCoins" recolhido, saldo, "Ver todos os vencedores" e "Gastar na Loja"; só para quem ganhou algo na rodada; o "Pular" leva a ela). Com a animação de fusão da carta (`reveal-fusion.tsx`, ver `conhecimento-ovr.md`).
- "Pular" e progresso no topo; com movimento reduzido, tudo aparece parado. Sombra escura atrás do cabeçalho, e a "Sua rodada" rola abaixo dele.
