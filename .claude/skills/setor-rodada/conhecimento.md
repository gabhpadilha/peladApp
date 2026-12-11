# Rodada: conhecimento

Regras em vigor. Origem: texto movido do `CLAUDE.md` e do `.claude/rules/design-system.md` na organização por setores (2026-11-30).
Faxina de 2026-12-06: o conhecimento foi dividido por assunto e o histórico ("antes era...", prêmios que saíram, telas que saíram) foi para o fim do `decisoes.md`.
Decisões novas vão para `decisoes.md`; quando uma delas mudar algo daqui, corrija aqui também.

## Onde está cada assunto

- `conhecimento.md` (este): criar, corrigir, excluir e fechar rodada, lista de rodadas, Draft e próximos passos.
- `conhecimento-notas.md`: mesa tática, tela de notas, 3 estatísticas, votação rápida, notas anônimas e punição de quem não vota.
- `conhecimento-ovr.md`: OVR da carta e da rodada, média aparada, janela de 5 rodadas, gols no Ataque e jogou fora da posição.
- `conhecimento-gols.md`: gols junto com as notas, confirmação, organizador confirmando, artilharia e roteiro de gols.
- `conhecimento-premios.md`: quem ganha cada prêmio, desempate, Time do Mês, Campeão do Mês, insígnia congelada e premiação.
- Quanto XP, CanchaCoins e pontos do ranking cada coisa vale: `setor-economia`.

## Criar, corrigir, excluir e fechar

- **Rodadas:** criar sempre por `create_match(grupo, data, membros[], times[], reservas[])` (rodada + presença + time e marca de reserva de cada um, atômico, `security invoker`, mínimo 2 titulares). Todo presente tem time: **1 = Branco, 2 = Preto** (`lib/teams.ts`; a função recusa outros números) e `match_attendance.reserve` marca quem começa no banco do seu time (avalia e é avaliado como os outros). Sorteio em `lib/draft.ts` (`draftMatch(players, random, playersPerTeam)`: sempre Branco x Preto com os titulares do formato da pelada sorteados (5 no futsal, 7 no Fut 7, 8 no society, 11 no campo; `lib/match-format.ts`, decisão de 2026-12-03; Fut 7 em 2026-12-11); goleiros um por time e linha pelo OVR equilibrando soma e tamanho; o excedente vira reservas, divididos igualmente entre os dois times). Fechar = `close_match(rodada, tema)` pelo organizador (`app/rodadas/_actions/close-match.ts`; fecha e calcula os prêmios na mesma transação, ver `conhecimento-premios.md`). Placar existe no schema, mas não é usado.
- **Excluir rodada (`deleteMatch`):** qualquer organizador exclui uma rodada criada errada, aberta ou fechada (policy "matches: organizador apaga", sem migration). A cascata do banco leva presenças, notas, votos e prêmios (insígnias) dela, e o OVR/ranking de todos é recalculado sem a rodada (por isso a confirmação avisa). A numeração segue `max(round)+1`: excluir a última reaproveita o número; excluir uma do meio deixa um buraco.
- **Fechar rodada só com 5 envios completos:** `close_match` conta quem deu nota para todos os outros presentes e recusa com o código `PA005` (mensagem em `close-match.ts`); o botão "Fechar rodada" fica desativado com "Faltam N envios (mínimo 5)". Rodada com menos de 5 presentes nunca fecha: exclua. Entrar/criar grupo só por `join_group`/`create_group`/`get_invite`.

**Corrigir a lista da rodada aberta (2026-11-06, função `update_match_roster`, migration `20261107150000`, recriada em `20261120120000_goals_with_ratings.sql`):** na mesa tática, o organizador vê "Faltou alguém ou entrou alguém errado? · Corrigir" (`RosterEditor`): coloca quem faltou, tira quem entrou sem jogar e troca time ou banco de cada um, sem excluir a rodada. Vale **até a rodada fechar** (desde 2026-11-28, quando os gols passaram a ir junto com as notas); quem já deu ou recebeu nota (ou voto) não sai (PA012 = lista travada); quem sai leva os gols que informou (cascata); quem entra informa os gols junto com as notas. Decisão do dono do app em 2026-11-06, depois da regra "rodada fechada é definitiva".

## Tela: Rodadas (`/rodadas`)

- **Rodadas (`/rodadas`, atração principal):** cabeçalho com nome da pelada, título "Rodadas", texto do fluxo e "N rodada(s) em avaliação". Organizador: "Nova rodada" em destaque (coluna larga, `3fr`) ao lado da lista; jogador: só a lista. "Nova rodada": data, checklist de confirmados (com OVR e "Marcar todos"), "Sortear times"/"Sortear de novo" (sempre Branco x Preto com titulares e reservas; ver Draft), cards dos times com média de OVR, aviso "rodízio no gol" e seletor de time/reserva. Sem placar. **Lista de rodadas compacta (2026-11-11, pedido do dono do app, pensando em 200+ rodadas):** a rodada em avaliação fica aberta (pede ação); cada rodada fechada é uma linha `<details>` ("Rodada N · Qui., 05 de nov." e a estrela com o Melhor Jogador) que abre o resumo, os prêmios e "Mesa tática"/"Vencedores"; só as **5 últimas fechadas** ficam à vista (`RECENT_CLOSED_ROUNDS`) e as outras vão para **"Rodadas anteriores"**, agrupadas por **ano → mês**, tudo recolhido (`matches-list.tsx`; versão 3.31.1). A leitura dos prêmios dessa tela usa `fetchAllRows` (cortava perto da rodada 100). Rodadas com "Fechar rodada" (confirmação) e **"Excluir"** (texto vermelho; confirmação em tom `destructive`: em rodada fechada avisa que notas, votos e cartas somem e o OVR é recalculado; "Não dá para desfazer").

### 🔄 Rodada e feedback de OVR

- **O organizador só fecha com pelo menos 5 envios completos** (decisão do dono do app em 2026-10-23): até lá, "Fechar rodada" fica desativado com "Faltam N envios (mínimo 5)"; o banco (`close_match`) também recusa. Planejado: fechar sozinha 24h após o jogo (respeitando o mínimo). Antes de fechar: "N enviaram notas".
- Planejado (ainda não feito por inteiro, ver "Próximos passos"): ao fechar, o OVR anima do antigo ao novo (▲ `success` / ▼ `destructive`); se a faixa mudar, a carta vira com animação de revelação (Framer Motion).

## 🎲 Draft (`draftMatch` em `lib/draft.ts`)

- **Sempre 2 times: Branco (1) e Preto (2)** (`lib/teams.ts`), cada um com os titulares do formato da pelada (`MATCH_FORMAT_INFO` em `lib/match-format.ts`: futsal **5** = 1 goleiro + 4 na linha, Fut 7 7 = 1 + 6, society 8, campo 11; decisão do dono do app em 2026-12-03, Fut 7 em 2026-12-11). No Fut 7, o organizador escolhe o esquema de cada time na mesa (2-3-1 padrão, 3-2-1, 2-2-2, 3-1-2; `matches.scheme_team_1`/`scheme_team_2`). No futsal, até 10 confirmados, todo mundo é titular.
- **Quem é titular é sorteado de verdade** (Fisher–Yates, justo para todos): 2 goleiros sorteados vão ao gol; os goleiros a mais disputam a linha com os demais; as vagas restantes da linha são sorteadas.
- Os 2 times de titulares são **equilibrados pelo OVR**: goleiros primeiro (um por time), a linha do maior para o menor OVR, sempre no time com menos jogadores e, no empate, menor soma. Sem nota → média do grupo. Faltou goleiro: um de linha completa o time, marcado "rodízio no gol".
- **O excedente vira reservas, divididos igualmente entre Branco e Preto** (um a mais num dos times se for ímpar), também equilibrando o OVR do elenco todo. Reserva = presente com time e `match_attendance.reserve = true`: avalia e é avaliado.
- No formulário: só "Sortear times"/"Sortear de novo", cards **Time Branco** e **Time Preto** (bolinha da cor, média de OVR dos titulares) com a lista de titulares e, abaixo (tracejado), **Reservas · N**. O organizador ajusta antes de criar: cada jogador tem o seletor Branco / Branco · reserva / Preto / Preto · reserva. Na lista de rodadas: "Branco x Preto · 10 titulares + 3 reservas"; na tela de notas e na votação: "Branco ·", "Preto · reserva ·".

## Próximos passos

- Fechamento automático da rodada 24h depois do jogo.
- Animação de revelação do OVR ao fechar a rodada: em parte feita na "Sua rodada" da premiação (OVR antes → depois e aviso de troca de faixa); falta a carta virando.
Pendente, perguntar ao dono: selo "OVR provisório" (citado em 2026-11-10, ver `conhecimento-ovr.md`).
