# Decisões · Economia do jogo

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-03 · Bônus diário, Garra e 40 CC por rodada (design, ainda sem código)
O dono nunca tirou uma lendária e achou o jogo "inacessível demais", com CC baixo nas rodadas; quer também um login diário como o do Marvel Future Fight. Meta dele: "todo mundo ter a oportunidade de tirar uma lendária pelo menos 1 vez por mês, no máximo estourando 2 meses". Decidido (detalhes e escolhas de Claude em `docs/superpowers/specs/2026-12-03-login-diario-garra-design.md`):
- **Bônus diário** em calendário mensal: 20 CC por dia; um dia por semana, Pacote Pelada; 6 de 7 dias na semana, Pacote Destaque; 25 dias no mês, **Pacote do Mês** (5 skins). Faltou um dia, segue de onde parou e só perde aquele prêmio. Fecha dentro de cada mês, com o evento. No lançamento e para quem entra no meio do mês, meta proporcional (dias restantes − 5; semana − 1).
- **Garra:** barra que enche ao abrir pacotes (Craque +5, Destaque +3, Pelada +2, Reserva +1, para o pacote barato não virar atalho), limite 50, nunca cai, lendária por sorte não zera ("a sorte é uma coisa separada da nossa barra de progressão"); cheia dá o **Pacote Lendário** (3 skins, 1 lendária garantida). Começa zerada no lançamento. As skins dele podem ser vendidas.
- **Jogar a rodada: 20 → 40 CC**, só daqui para frente.
- Chances dos pacotes e preços da Loja não mudam. Prévia das telas aprovada.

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
