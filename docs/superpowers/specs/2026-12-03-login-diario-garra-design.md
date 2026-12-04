# Bônus diário, Garra e rebalanceamento de CC (design)

Setor: **Economia do jogo** (com o **Estúdio de cartas** para as capas dos pacotes novos e a **Interface** para as telas). Conversa com o dono do app em 2026-12-03. Prévia visual aprovada pelo dono no mesmo dia (`app/auth/previa/login-diario`, temporária, não vai para o commit).

## Por quê

O dono, que ganhou vários prêmios, nunca tirou uma lendária: "to achando algo inacessível demais, e acho que isso também passa pela premiação baixa de CC nos jogos". Hoje um jogador assíduo abre uns 5 ou 6 pacotes por mês e precisa, em média, de 30 a 40 pacotes para tirar uma lendária (6 meses ou mais). A rodada rende de 40 a 60 CC, e o pacote mais barato custa 200.

Ele também quer um motivo para o jogador abrir o app nos dias sem pelada, inspirado no calendário de login do Marvel Future Fight: um prêmio por dia, prêmios maiores por semana e por mês.

**Meta do dono:** "todo mundo ter a oportunidade de tirar uma lendária pelo menos 1 vez por mês, no máximo estourando 2 meses" (para o jogador assíduo).

## Objetivos

1. **Bônus diário:** um calendário mensal de login com prêmio no primeiro acesso de cada dia, prêmio semanal e prêmio do mês.
2. **Garra:** uma barra de progresso que enche a cada pacote aberto. Quando completa, dá o **Pacote Lendário**, com uma lendária garantida.
3. **Mais CC na rodada:** jogar a rodada passa de 20 para 40 CC.
4. **Dois pacotes novos:** o Pacote do Mês e o Pacote Lendário.

## Fora do escopo (não fazer)

- Mudar as chances dos pacotes (`pack_tier_odds` fica como está; quem faz o trabalho é a Garra).
- Mudar os preços da Loja (`PACK_SHOP_PRICES`).
- Lembrete por push de "você ainda não pegou o bônus de hoje" (pode vir depois).
- Novas lendárias de janeiro (o dono quer dobrar os desenhos em janeiro: trabalho do Estúdio de cartas, à parte).

## O que deixaria isso ruim, mesmo funcionando

- Logar valer mais do que jogar a pelada, ou a Loja perder o sentido (o motivo de o Craque semanal ter saído: ver abaixo).
- A lendária deixar de ser rara no Mercado.
- O saldo de alguém cair por causa da mudança (tudo é recalculado do histórico).
- Comprar só o pacote barato virar o atalho para a garantia.

## Decisões do dono

### Bônus diário (calendário do mês)

| Quando | Prêmio |
|---|---|
| Dia comum (primeiro acesso do dia) | **20 CC** |
| Um dia por semana | **Pacote C · Pelada** no lugar dos 20 CC |
| Semana com **6 dos 7 dias** logados | **Pacote B · Destaque** |
| Mês com **25 dias** logados | **Pacote do Mês**: 5 skins |

- **Faltou um dia, o calendário continua** e só aquele prêmio se perde ("continua de onde parou, só perde o prêmio do dia"). O calendário é preso às datas: o dia 13 perdido fica marcado como perdido, e ninguém volta ao dia 1.
- **O calendário fecha dentro de cada mês** e recomeça no dia 1º, junto com o evento e o conjunto de pacotes do mês.
- **Mês do lançamento (dezembro de 2026):** a meta se ajusta para "todo mundo conseguir completar o login do mês". Regra: o prêmio do mês exige `(dias do lançamento até o fim do mês) − 5` dias; uma semana que começa antes do lançamento exige `(dias dela depois do lançamento) − 1`. A partir de janeiro, regra cheia (25 e 6).
- **Jogador novo no meio do mês** (de janeiro em diante) ganha a mesma meta proporcional: `(dias da entrada até o fim do mês) − 5` para o Pacote do Mês e `(dias da semana depois da entrada) − 1` para a semana, nunca abaixo de 1. A data de entrada é a da participação na pelada (`group_members`).
- Versão recusada pelo dono depois da conta: Craque toda semana e um pacote mediano em outro dia (dava ~1,7 lendária por jogador por mês e tirava o sentido da Loja). O dono escolheu a versão ajustada acima.

### Garra

- Nome: **Garra** (escolhido pelo dono).
- **Enche só ao abrir pacotes**, pela faixa do pacote, para o pacote barato não virar atalho: **A · Craque +5, B · Destaque +3, C · Pelada +2, D · Reserva +1**. Vale para todos os pacotes (rodada, objetivos, Loja, login, prêmio do mês, boas-vindas).
- **Limite: 50.** Barra cheia dá **1 Pacote Lendário** e ela recomeça (o que passou de 50 sobra para a próxima).
- **A barra nunca cai.** Tirar uma lendária por sorte não zera nada: "a sorte é uma coisa separada da nossa barra de progressão".
- **Começa zerada para todo mundo no lançamento**: pacotes abertos antes não contam.
- **Visível**, com a tela aprovada (topo da Loja: "Garra 34/50", as 4 capas com +5/+3/+2/+1 e "Faltam N para o Pacote Lendário").

### Pacotes novos

- **Pacote do Mês** (prêmio dos 25 dias): 5 skins do conjunto do mês, pelas chances da faixa A, sem repetir dentro do pacote (mesma mecânica do prêmio do mês, `draw_pack_multi`).
- **Pacote Lendário** (Garra cheia): 3 skins, **uma lendária garantida** do conjunto do mês e as outras duas pelas chances da faixa A, sem repetir dentro do pacote.
- As skins dos dois, **a lendária garantida inclusive, podem ser vendidas** no Mercado e na venda rápida, como qualquer skin (decisão do dono). Repetida vira cópia extra, como nos outros pacotes.
- Não são vendidos na Loja. Capa própria de cada um feita pelo Estúdio de cartas (na prévia: dourada para o Lendário, roxa para o do Mês, provisórias).

### CC da rodada

- **Jogar a rodada: 20 → 40 CC**, **só daqui para frente**, com uma data de corte como o `AWARD_XP_CUTOFF` (rodadas antes do lançamento continuam valendo 20).

## Números esperados (conta da conversa, aproximada)

| Jogador assíduo, por mês | Hoje | Com o design |
|---|---|---|
| CC | ~200 | ~730 |
| Pacotes | ~5-6 | ~11-12 |
| Garra | – | ~48 (barra cheia a cada 4 ou 5 semanas, sem comprar nada) |
| Lendárias | ~0,15 | ~1,3 |

Quem só abre o app no dia da rodada junta uns 18 de Garra por mês (quase 3 meses para encher a barra) e passa a uns 280 CC. É de propósito: o login é o que acelera.

## Telas (prévia aprovada)

1. **Aviso do bônus diário:** abre sozinho no primeiro acesso do dia. Mostra o prêmio de hoje ("Dia 18 recolhido!"), o calendário do mês em 7 colunas com uma coluna "Semana" no fim de cada linha (✓ recolhido, ✗ perdido, hoje destacado, futuros com o prêmio: moeda "20" ou a capa do Pelada; na coluna, a capa do Destaque com "4/6" ou "Ganhou") e a barra do **Pacote do Mês** ("16/25 · Faltou um dia? Segue de onde parou."). Botão principal: "Abrir agora" quando o prêmio é um pacote. Os dias 29 a 31 não formam semana: contam só para o mês.
2. **Loja:** no topo, o cartão da **Garra**. Abaixo, o atalho **"Bônus diário · Hoje recolhido · 16/25 no mês · Ver calendário"** (reabre o aviso). Depois, Meus pacotes como hoje.
3. **Abertura de pacote:** depois da skin, "+N de Garra" com a barra. Se completar: "Garra cheia · 50/50" e o cartão **"Pacote Lendário!"** com Abrir agora / Guardar.

Os textos pequenos do calendário (dia, "20", "Pelada") ficaram abaixo do mínimo de 12 px na prévia: a versão final respeita o piso do `design-system.md`.

## Restrições do projeto

- **Nada de XP ou moeda é gravado; tudo sai do histórico.** O histórico novo é o registro dos acessos (um por jogador por dia). As CC do login saem da contagem desses registros, e a Garra sai dos pacotes abertos depois do lançamento (`opened_at`) somados pela faixa.
- **O servidor calcula e cobra.** O recolhimento do dia acontece no servidor (data no fuso de Brasília, `America/Sao_Paulo`), não no relógio do celular. A conta do saldo usada para comprar na Loja (`shop_buy_pack` e o `getLeague`) precisa somar as CC do login e os 40 CC novos, nos dois lugares.
- **Idempotente:** abrir o app duas vezes no mesmo dia, em duas abas ou dois aparelhos, gera um recolhimento só. Entregar o pacote da semana, o do mês e o Lendário também (nunca dois para o mesmo marco).
- Leituras que crescem com o tempo passam por `fetchAllRows`.
- Pacotes novos usam `packs.source` (valores novos na restrição `packs_source_check`), sem `match_id`.
- Só jogador ativo recolhe. Cada participação numa pelada (`group_members`) tem o seu calendário e a sua Garra, como o saldo.
- Banco de produção: migration revisada, dry-run e ok do dono antes de aplicar. Sessão na nuvem: deixar a migration pronta para o dono aplicar.
- Conjunto do mês sem lendária: o Pacote Lendário não pode ser entregue vazio (ver abaixo).

## Escolhas minhas (o dono pode corrigir)

- O dia vira à **meia-noite de Brasília**.
- O recolhimento acontece **no primeiro acesso do dia** a qualquer tela logada, e o aviso abre na Home.
- O pacote semanal (Pelada) cai sempre no **4º dia de cada semana** (dias 4, 11, 18 e 25). As semanas são os blocos 1–7, 8–14, 15–21 e 22–28.
- O **Pacote do Mês enche a Garra como um Craque (+5)**; o **Pacote Lendário não enche a Garra**, para não virar um ciclo que se alimenta sozinho.
- Os prêmios da semana e do mês são entregues **na hora em que a meta é batida** (no 6º dia da semana, no 25º dia do mês), sem esperar a semana acabar.
- Garra que passa de 50 sobra para a próxima barra.
- Pacote recebido e ainda fechado não conta para a Garra: ela sobe ao abrir.
- Os pacotes do login usam o conjunto do mês do recolhimento, como os outros.
- **Jogador em mais de uma pelada:** um acesso recolhe o dia em todas as peladas em que ele está ativo (cada uma tem o seu saldo, o seu calendário e a sua Garra).
- **Data de lançamento:** o dia em que a função entra no ar, guardado como constante (corte dos 40 CC, zero da Garra e primeiro dia do calendário de dezembro).
- **Meta parcial nunca abaixo de 1 dia** (semana ou mês com poucos dias depois do lançamento).
- **Mês sem conjunto de pacotes:** o prêmio de pacote fica guardado e é entregue quando houver conjunto (as CC saem normalmente).


## Fica com quem construir

- Estrutura exata das tabelas e funções, e se a Garra é calculada no app ou numa função do banco (respeitando "nada gravado além do histórico").
- Como o servidor percebe que a barra cruzou 50 e entrega o Pacote Lendário uma vez só (por exemplo, comparando `floor(garra / 50)` com quantos Pacotes Lendários já existem).
- O que fazer se o conjunto do mês não tiver lendária: guardar o direito e entregar quando houver (a regra do setor já exige as 4 raridades antes do dia 1º).
- Textos de "Como ganhar CanchaCoins" (`COIN_RULES`) e a tela "Sua rodada" (`walkRounds`) com os 40 CC.
- Slide novo no `NewsSlider` explicando o bônus diário e a Garra.
- Testes no padrão de `supabase/tests/*` (recolhimento duplo no mesmo dia, virada de mês, semana parcial do lançamento, Garra cruzando 50 duas vezes, saldo na compra da Loja).
