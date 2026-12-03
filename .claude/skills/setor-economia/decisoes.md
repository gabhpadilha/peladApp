# Decisões · Economia do jogo

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-03 · O aviso do bônus abre no 1º acesso do dia (versão 3.55.2)
Pedido do dono: "abri o app pela primeira vez no dia, já abre com o modalzinho indicando o que eu ganhei; do jeito que tá fica meio escondido". Antes, o aviso só abria quando o banco registrava o dia naquele exato acesso; se o dia já tinha sido registrado (outro aparelho, ou uma versão antiga do app no ar), não aparecia nada. Agora `claimDailyLogin` devolve o calendário e os pacotes do bônus que saíram hoje, e o `DailyLoginClaimer` abre o aviso no 1º acesso do dia **em cada aparelho** (chave `cancha:daily-login-seen` no `localStorage`), mostrando o +20 CC (dia comum) ou os pacotes do dia. Pacote já aberto em outro aparelho aparece como "Já aberto" e fica fora do "Abrir agora". Sem calendário (banco fora), não marca e tenta de novo na próxima tela.

### 2026-12-03 · Bônus diário, Garra e 40 CC por rodada (no ar desde 2026-12-03, versão 3.55.1)
O dono nunca tirou uma lendária e achou o jogo "inacessível demais", com CC baixo nas rodadas; quer também um login diário como o do Marvel Future Fight. Meta dele: "todo mundo ter a oportunidade de tirar uma lendária pelo menos 1 vez por mês, no máximo estourando 2 meses". Decidido (detalhes e escolhas de Claude em `docs/superpowers/specs/2026-12-03-login-diario-garra-design.md`):
- **Bônus diário** em calendário mensal: 20 CC por dia; um dia por semana, Pacote Pelada; 6 de 7 dias na semana, Pacote Destaque; 25 dias no mês, **Pacote do Mês** (5 skins). Faltou um dia, segue de onde parou e só perde aquele prêmio. Fecha dentro de cada mês, com o evento. No lançamento e para quem entra no meio do mês, meta proporcional (dias restantes − 5; semana − 1).
- **Garra:** barra que enche ao abrir pacotes (Craque +5, Destaque +3, Pelada +2, Reserva +1, para o pacote barato não virar atalho), limite 50, nunca cai, lendária por sorte não zera ("a sorte é uma coisa separada da nossa barra de progressão"); cheia dá o **Pacote Lendário** (3 skins, 1 lendária garantida). Começa zerada no lançamento. As skins dele podem ser vendidas.
- **Jogar a rodada: 20 → 40 CC**, só daqui para frente.
- Chances dos pacotes e preços da Loja não mudam. Prévia das telas aprovada.
- **Código (plano em `docs/superpowers/plans/2026-12-03-login-diario-garra-plan.md`):** migration `20261204120000_daily_login_garra.sql` (tabela `daily_logins`, `claim_daily_login`, `get_my_login_days`, `settle_daily_login`, `settle_garra`, `grant_reward_pack`, `open_pack` entregando o Pacote Lendário; `packs.period` com `unique (member_id, source, period)` segura um prêmio por marco); teste `supabase/tests/daily-login/daily-login.mjs` (27 verificações). App: `lib/daily-login.ts` (regras e calendário), `lib/garra.ts`, `lib/daily-login-data.ts`, `app/_actions/daily-login.ts`, `components/daily-login-claimer.tsx` (no cabeçalho: recolhe no 1º acesso do dia e abre o aviso), `components/daily-login-dialog.tsx`, `components/special-pack-cover.tsx` (capas **provisórias** do Pacote do Mês e do Lendário, até a arte do Estúdio de cartas), Loja com `GarraCard` e o atalho "Bônus diário", "+N de Garra" e Pacote Lendário na abertura (`pack-opener.tsx`), slide "Bônus diário e Garra" no `NewsSlider`, 40 CC por rodada a partir de `LOGIN_LAUNCH_DATE` (`lib/progression.ts`) e as CC do login no saldo (`getLeague`). **`LOGIN_LAUNCH_DATE` e `login_launch_date()` foram para 2026-12-03 (lançado no mesmo dia, a pedido do dono: "pode lançar agora já"); migration aplicada em produção pela API do Supabase em 2026-12-03 e registrada em `schema_migrations`.** Os pacotes novos abrem com o vídeo do Craque até o Estúdio fazer o deles.

### 2026-12-01 · A Loja vende só pacotes (saiu a personalização premium)
Pedido do dono: "na loja, pode eliminar as personalizações premium, não faz mais sentido ter isso no jogo; manter só os pacotinhos" (mais pacotes entram depois, "para povoar bem a Loja"). O que mudou:
- Saíram as vitrines de cartas avulsas (premium e de evento), a ação `buyCardSkin` (o servidor não vende mais carta avulsa) e a barra de nível da Loja ("no nível X libera a…"). `getShop` não monta mais as vitrines.
- Quem já comprou continua usando e pode vender no Mercado (Eu → Minhas cartas). O Mercado não mudou.
- O aviso de primeiro login deixou de dar a Esmeralda grátis "na Loja": continua com os CanchaCoins e manda para os pacotes. **Jogador novo não ganha mais a Esmeralda.**
- O slide da Loja na Home, fora de lançamento e evento, fala de pacotes e mostra skins de pacote.

### 2026-12-01 · Conjunto de dezembro completo
O conjunto de pacotes de dezembro estava só com 8 épicas e 3 lendárias, e o sorteio (`draw_pack_pick`) só pesa as raridades que existem no mês: todo pacote, até o Reserva, sairia épico ou lendário. Achado no lançamento; nenhum pacote de dezembro tinha sido sorteado ainda. Com o ok do dono, entraram 6 comuns e 6 raras (`supabase/scripts/pack-set-2026-12-comuns-raras.sql`, aplicado em produção em 2026-12-01). **Regra para os próximos meses: o conjunto do mês precisa ter as 4 raridades antes do dia 1º.**

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O que foi decidido até hoje está em `conhecimento.md`.
