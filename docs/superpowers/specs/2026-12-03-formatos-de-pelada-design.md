# Formatos de pelada (futsal, society e campo): design

Data: 2026-12-03. **Aprovado pelo dono e implementado no mesmo dia** (notas sem mudança, 3-3-1 e 4-4-2, Time do Mês com 5). Pedido do dono do app: "se eu tiver algum cliente que queira society (8 para cada lado) ou campo (11 para cada lado), quero ter na mão já, pronto". Setores: Rodada (sorteio, mesa tática, revelação) e Engenharia (banco); toca Interface (Elenco, telas) e Atendimento (criar a pelada no `/admin`).

## Onde estamos

Hoje o app só sabe jogar **futsal, 5 contra 5** (1 goleiro e 4 na linha, esquema 1-2-1). O que já não depende do tamanho: notas, OVR, cartas, prêmios da rodada, ranking, pacotes, Loja e o **mínimo de jogadores para gerar pacote** (`groups.pack_min_players`, ajustável no `/admin`).

Preso no futsal (levantado no código em 2026-12-02):

| Peça | Onde | O que faz hoje |
|---|---|---|
| Sorteio | `lib/draft.ts` (`PLAYERS_PER_TEAM = 5`) | 5 titulares por time; o resto vira reserva |
| Posições | enum `player_position` no banco (`FIX`, `ALA`, `PIV`, `GOL`), `types/player.ts`, formulários do Elenco | só posições de futsal |
| Mesa tática | `lib/formation.ts` (`FORMATION_SLOTS`), `team-pitch.tsx` (`SLOT_CELLS`) | 5 vagas no 1-2-1, numa grade de 3 colunas |
| Revelação | `reveal-team.tsx` | o Time do Mês entra em campo nas 5 vagas do 1-2-1 |
| Textos | formulário de criar rodada e outros | "5 titulares", "1 goleiro + 4 na linha", "quadra" |

## A proposta

### 1. Formato é da pelada

Coluna nova `groups.format` (`futsal` | `society` | `campo`, padrão `futsal`, então nenhuma pelada atual muda). Escolhido no `/admin` ao criar ou editar a pelada. Um arquivo só concentra o que cada formato significa (`lib/match-format.ts`):

| Formato | Por time | Esquema na mesa | Mínimo sugerido para pacote | Posições da linha |
|---|---|---|---|---|
| Futsal | 5 (1 + 4) | 1-2-1 | 10 | Fixo, Ala, Pivô |
| Society | 8 (1 + 7) | 3-3-1 | 16 | Zagueiro, Lateral, Volante, Meia, Atacante |
| Campo | 11 (1 + 10) | 4-4-2 | 22 | Zagueiro, Lateral, Volante, Meia, Atacante |

O mínimo para pacote continua ajustável por pelada; ao trocar o formato no `/admin`, o campo já vem preenchido com o número sugerido.

### 2. Posições

O banco ganha as posições novas no mesmo enum (`ZAG`, `LAT`, `VOL`, `MEI`, `ATA`; acrescentar valor em enum não mexe em nada que já existe). O Elenco mostra só as posições do formato da pelada. **Goleiro é igual nos três formatos.**

**Notas e OVR (a regra que dependia do dono):** proposta de **não mudar nada**. Toda posição de linha avalia as mesmas 6 estatísticas (Velocidade, Chute, Passe, Drible, Defesa, Físico) e o goleiro as dele, como hoje. O banco já trata qualquer posição que não é goleiro como linha, então OVR, prêmios e cartas funcionam sem migration de regra. A posição serve para o lugar na mesa tática e o que aparece escrito na carta (ex.: "ZAG · Nível 8").

### 3. Sorteio

`PLAYERS_PER_TEAM` sai da constante e vem do formato: 5, 8 ou 11 titulares por time, sempre 1 goleiro por time quando houver, linha equilibrada pelo OVR, excedente como reservas divididos igualmente. É o mesmo algoritmo de hoje, só com o número do formato. Textos do formulário passam a ler o formato ("8 titulares: 1 goleiro + 7 na linha").

### 4. Mesa tática

O esquema deixa de ser uma grade fixa de 3 colunas e passa a ser **linhas de vagas**, do ataque (em cima) para o gol (embaixo); cada linha centraliza as suas cartas. Assim o mesmo componente desenha os três esquemas:

- Futsal 1-2-1: `[PIV] [ALA ALA] [FIX] [GOL]` (igual a hoje).
- Society 3-3-1: `[ATA] [MEI VOL MEI] [LAT ZAG LAT] [GOL]`.
- Campo 4-4-2: `[ATA ATA] [MEI VOL VOL MEI] [LAT ZAG ZAG LAT] [GOL]`.

Quem sobra (duas posições iguais a mais, time sem goleiro) ocupa as vagas vazias, como hoje. No celular, com 4 cartas numa linha, cada carta fica com cerca de 22% da largura (ver a prévia). As linhas do campo desenhado continuam só de fundo; no campo de 11 a área fica proporcionalmente menor.

### 5. Revelação e Time do Mês

O Time do Mês continua com **5 cartas** em qualquer formato (os 5 primeiros do ranking do mês; é um prêmio, não uma escalação). A revelação dele em campo segue no 1-2-1 de 5 vagas. Nada muda.

## Fora do escopo

- Mais de 2 times em quadra ao mesmo tempo, rodízio e placar (continuam no WhatsApp).
- Notas diferentes por posição (zagueiro com peso maior em Defesa etc.): só se o dono pedir depois.
- Mudar o formato de uma pelada que já tem rodadas: permitido, mas as rodadas antigas continuam com as posições que tinham (a mesa de uma rodada antiga monta com o esquema do formato atual).

## Passo a passo

1. **Banco (migration, com o ok do dono):** `groups.format` com padrão `futsal`; valores novos no enum `player_position`. `npm run db:types`.
2. **`lib/match-format.ts`:** os três formatos (titulares por time, esquema em linhas, posições, mínimo sugerido).
3. **Sorteio** lendo o formato da pelada; textos do formulário de criar rodada.
4. **Mesa tática** em linhas de vagas (`lib/formation.ts` genérico e `team-pitch.tsx`), com testes do futsal para garantir que fica igual.
5. **Elenco e Eu:** seletor de posição pelo formato; carta mostrando a sigla nova.
6. **`/admin`:** seletor de formato ao criar e editar a pelada, já preenchendo o mínimo para pacote.
7. **Conferir** com uma pelada de teste de society e uma de campo (dados fictícios, prévias no tamanho do celular) e registrar nos setores.
