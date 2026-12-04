# Plano · Bônus diário, Garra e 40 CC por rodada

Design aprovado pelo dono em 2026-12-03: `docs/superpowers/specs/2026-12-03-login-diario-garra-design.md`. Setores: Economia (dono do assunto), Estúdio de cartas (capas e vídeo), Interface (telas), Engenharia (migration).

Ordem pensada para o banco ficar pronto e testado antes das telas, e para nada ir à `main` antes de a migration estar aplicada (a Home e a Loja vão chamar funções novas).

## Etapa 0 · Preparar

- `git fetch origin main` e partir da `main` mais nova numa branch `feat/login-diario-garra`.
- Ler: `lib/packs.ts`, `lib/progression.ts` (`walkRounds`, `COIN_RULES`, `AWARD_XP_CUTOFF`), `lib/league.ts` (`getLeague`, `coinsEarned`, `shopPackSpend`), `app/loja/_actions/buy-shop-pack.ts`, as migrations `20261108120000_packs`, `20261113120000_welcome_pack`, `20261118120000_monthly_prize_packs` (última versão de `open_pack` e `get_my_packs`), `components/pack-opener.tsx`, `pack-stage.tsx`, `pack-contents.tsx`, `pack-cover.tsx`, `app/_components/welcome-bonus-dialog.tsx`.
- Carregar `supabase-postgres-best-practices` antes da migration.

## Etapa 1 · Constantes no app (sem banco)

1. `lib/daily-login.ts` (novo): `LOGIN_LAUNCH_DATE` (`"AAAA-MM-DD"`, o dia em que vai ao ar), `LOGIN_DAY_COINS = 20`, `LOGIN_PACK_WEEKDAY = 4` (4º dia de cada bloco de 7), blocos de semana (1–7, 8–14, 15–21, 22–28), `LOGIN_WEEK_GOAL = 6`, `LOGIN_MONTH_GOAL = 25`, `LOGIN_GRACE_MONTH = 5`, `LOGIN_GRACE_WEEK = 1`, e as funções puras:
   - `loginDayReward(date)` → `{ kind: "coins", coins: 20 } | { kind: "pack", tier: "C" }`
   - `monthGoal(month, startDate)` e `weekGoal(week, startDate)`: meta cheia ou proporcional (`dias restantes − folga`, nunca abaixo de 1), com `startDate = max(LOGIN_LAUNCH_DATE, joined_at)`
   - `buildLoginCalendar(month, loggedDays, startDate, today)` → as células da tela (recolhido, perdido, hoje, futuro, antes do início) e o progresso da semana e do mês
   - `loginCoins(loggedDays)` → soma de 20 CC dos dias que não são de pacote
2. `lib/garra.ts` (novo): `GARRA_POINTS = { A: 5, B: 3, C: 2, D: 1 }`, `GARRA_GOAL = 50`, `garraFromPacks(openedPacks)` (só pacotes abertos a partir de `LOGIN_LAUNCH_DATE`, ignora `source = 'garra'`) e `garraProgress(total)` → `{ current: total % 50, goal: 50, completed: floor(total / 50) }`.
3. `lib/progression.ts`: `COINS_PLAYED` passa a depender da data da rodada: 20 antes de `LOGIN_LAUNCH_DATE`, 40 a partir dela (mesmo padrão do `AWARD_XP_CUTOFF`, que cuida de "Sua rodada" via `walkRounds`). `COIN_RULES`: "Jogar uma rodada +40" e uma linha nova "Bônus diário +20 por dia".
4. Os mesmos números ficam espelhados no SQL (Etapa 2). Comentário nos dois lados apontando um para o outro.

## Etapa 2 · Migration `2026MMDD120000_daily_login_garra.sql`

Tudo `security definer`, `set search_path = ''`, sem acesso direto às tabelas novas (só pelas funções), RLS ligado.

1. **`daily_logins`**: `member_id` (FK `group_members`), `group_id`, `day date` (data de Brasília), `created_at`; `primary key (member_id, day)`. É o histórico de onde saem as CC e as metas: nada de moeda gravada.
2. **`packs`**:
   - `packs_source_check` ganha `'login_day'`, `'login_week'`, `'login_month'` e `'garra'`; `packs_match_check` aceita essas sem `match_id`.
   - `size` passa a ir de 1 a 5.
   - Coluna nova `period text` (ex.: `2027-01-04`, `2027-01-w2`, `2027-01`, `garra-3`) com `unique (member_id, source, period)` parcial (`where period is not null`): é o que garante um prêmio por marco, mesmo com duas abas ou dois aparelhos.
3. **Constantes no banco**: `pack_config` ganha `garra_goal = 50`, `login_week_goal = 6`, `login_month_goal = 25` e as folgas; a data de lançamento numa função `login_launch_date()` (imutável, fácil de trocar numa migration).
4. **`claim_daily_login()`** (chamada pelo jogador logado):
   - Data de hoje em `America/Sao_Paulo`.
   - Para **cada participação ativa** do `auth.uid()`: `insert … on conflict do nothing` em `daily_logins`.
   - Dia de pacote (4º do bloco): pacote C `login_day`, `period` = a data.
   - Conta os dias da semana e do mês dessa participação. Se bateu a meta (cheia ou proporcional pelo `max(lançamento, joined_at)`), pacote B `login_week` e Pacote do Mês (`login_month`, tier A, `size = 5`, `draw_pack_multi(mês, 'A', 5)` em `pack_items`).
   - **Sem conjunto do mês:** não entrega pacote naquele instante. A cada chamada, a função também procura marcos já batidos (do mês corrente e anteriores, desde o lançamento) sem pacote e entrega quando houver conjunto. Assim o prêmio fica guardado sem tabela extra.
   - Devolve, por participação, o que saiu hoje (`coins` ou o pacote) e se já tinha recolhido, para o aviso.
5. **`get_my_login_calendar(target_group, month)`**: dias logados do mês, `joined_at` e os pacotes de login do mês (para a tela). Só lê da própria participação.
6. **`open_pack`** (recriada a partir da versão de `20261118120000`): depois de abrir, soma a Garra da participação (pacotes abertos desde o lançamento, pontos pela faixa, sem `garra`); se `floor(total / 50)` > número de pacotes `garra`, cria o **Pacote Lendário** (`source = 'garra'`, `period = 'garra-N'`, `size = 3`): 1 lendária sorteada entre as lendárias do conjunto do mês (peso igual) + 2 por `draw_pack_multi` na faixa A sem repetir a lendária. Sem lendária no conjunto, aplica a mesma regra do "guardado". Devolve também `garra_before`, `garra_after` e o id do Pacote Lendário criado (para a animação "+N de Garra").
7. **`get_my_packs`**: devolve `source`, `period` e `size` até 5; adicionar `opened_at` se faltar (o app calcula a Garra daí).
8. Grants: `claim_daily_login`, `get_my_login_calendar`, `open_pack`, `get_my_packs` para `authenticated`; revogar de `public` e `anon`.

**Testes** em `supabase/tests/daily-login/daily-login.mjs` (padrão dos outros): duas chamadas no mesmo dia geram um registro; dia de pacote; 6/7 dá o Destaque uma vez só; 25 dias dá o Pacote do Mês com 5 skins sem repetir; meta proporcional do lançamento e de quem entra no dia 10; virada de mês; duas peladas recolhem juntas; sem conjunto o marco fica pendente e sai depois; Garra cruzando 50 e 100 cria 2 Pacotes Lendários, e reabrir não cria outro; lendária por sorte não mexe na Garra; Pacote Lendário não soma Garra; jogador desativado não recolhe.

**Aplicar:** `npx supabase db push --dry-run` e, com o ok do dono, `npx supabase db push` e `npm run db:types`. Numa sessão na nuvem: deixar o SQL revisado e pedir para o dono aplicar na máquina dele.

## Etapa 3 · Dados e ações no app

1. `lib/league.ts` (`getLeague`): ler `daily_logins` da pelada (via função ou `fetchAllRows`) e somar `loginCoins` em `coinsEarned` de cada um. Como `buyShopPack` manda `coinsEarned + shopPackSpend` como `earned_gross`, a conferência de saldo da Loja já passa a contar o login e os 40 CC sem mudar o SQL da compra.
2. `app/_actions/daily-login.ts`: `claimDailyLogin()` chama `claim_daily_login` com o login do jogador e devolve o resultado da pelada ativa; `updateTag` nas tags de pacotes e saldo.
3. `lib/packs.ts`: tipos e rótulos dos sources novos ("Bônus diário", "Prêmio da semana", "Pacote do Mês", "Pacote Lendário"), `size` até 5 e a Garra a partir de `get_my_packs`.
4. `open-pack.ts`: repassar `garra_before`, `garra_after` e o Pacote Lendário criado.

## Etapa 4 · Telas (seguir a prévia aprovada)

1. **Aviso do bônus diário** (`app/_components/daily-login-dialog.tsx`, cliente): um componente no layout logado chama `claimDailyLogin` uma vez por dia (o servidor decide; guarda a data no `sessionStorage` só para não chamar de novo a cada navegação) e abre o aviso na Home quando o recolhimento é novo. O conteúdo é o da prévia: prêmio de hoje, calendário de 7 colunas + "Semana", barra do Pacote do Mês e "Abrir agora" (abre com o `PackOpener`) quando o prêmio é pacote. Textos com no mínimo 12 px: se não couber "Pelada" na célula, usar só a capa e explicar na legenda.
2. **Loja** (`app/loja/page.tsx` e `_components/`): cartão da **Garra** no topo, atalho "Bônus diário · Ver calendário" (reabre o aviso) e Meus pacotes com os pacotes novos.
3. **Abertura** (`pack-opener.tsx`): depois da skin, "+N de Garra" com a barra; se completou, o cartão "Pacote Lendário!" com Abrir agora / Guardar. `PackContents` em grade para 5 skins (3 + 2). Respeitar `prefers-reduced-motion`.
4. **Sua rodada** e "Como ganhar CanchaCoins": 40 CC e a linha do bônus diário.
5. **`NewsSlider`**: slide novo explicando o bônus diário e a Garra.

## Etapa 5 · Estúdio de cartas (em paralelo, a partir da Etapa 2)

- Capas do **Pacote do Mês** e do **Pacote Lendário** em `PackCover` (novas variantes além de A–D), seguindo o padrão de evento do mês.
- Vídeo de abertura: até existirem vídeos próprios, os dois usam o rasgo da faixa A (`pacote-rasgo-A`); o Estúdio decide se faz vídeos novos no Blender (o Lendário pede um palco dourado próprio).
- Prévias no celular e aprovação do dono antes de entrar.

## Etapa 6 · Conferir e lançar

- `npx next typegen && npm run type-check && npm run lint && npm run build`.
- Conferir no celular (Chromium e WebKit do Playwright): aviso do dia, calendário com dia perdido, semana ganha, Garra subindo e completando, Pacote do Mês com 5 skins, Pacote Lendário, saldo da Loja.
- Apagar `app/auth/previa/login-diario` antes do commit.
- Registrar no `decisoes.md` da Economia (e corrigir o `conhecimento.md`), mandar o resultado para a Direção, perguntar a versão (função nova: sobe o número do meio) e, com o ok, subir na `main`.
- Definir `LOGIN_LAUNCH_DATE` (app e banco) com a data real do lançamento, logo antes de aplicar a migration.

## Riscos

- **App e banco com regras duplicadas** (metas, pontos da Garra, dia de pacote): os testes da Etapa 2 e as funções puras da Etapa 1 conferem os mesmos casos.
- **Saldo:** subir CC nunca deixa ninguém negativo; conferir na Loja que a compra aceita o saldo novo e recusa o que falta.
- **Pacote em dobro:** só o `unique (member_id, source, period)` segura; não confiar em conferência do app.
