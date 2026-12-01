# Decisões · Economia do jogo

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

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
