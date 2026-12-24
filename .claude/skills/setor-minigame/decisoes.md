# Decisões · Minigame

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-24 · Uma série valendo por dia de cada modo, pagando o triplo
O dono: "uma chance só por dia e aumenta bastante a quantidade de moedas... proporcionalmente"; "3 chances acho que é muita coisa para a pessoa ficar jogando, para ficar farmando moedinha".
- **1 série de pênaltis + 1 de faltas por dia** (eram 3 de cada). As 3 cobranças que se pode errar na série continuam.
- **Moedas ×3 por série:** 1–2 gols 15, 3–4 30, 5–7 45, 8–11 60, 12+ 75. O teto do dia segue em 150 CC, em 2 séries no lugar de 6.
- Depois da série do dia, só treino (sem moedas, recorde nem ranking). Objetivo da semana, Garra e ranking não mudam.
- **Abrir e sair sem bater não gasta a série:** o banco retoma a mesma. Depois da primeira cobrança, sair encerra a série.
- Código: migration `20261224140000_arcade_one_run_per_day.sql`, `lib/arcade.ts`, `run-card.tsx`, `how-it-works.tsx`; teste `supabase/tests/arcade/arcade.mjs` (81 verificações). **Migration ainda não aplicada em produção ao escrever isto.**

### 2026-12-21 · Pênalti: barra do perfeito mais fina e mais rápida (no ar, 3.68.2)
O dono: "tô achando os pênaltis muito fáceis... deixar a barra do perfect mais fininha ou deixar mais rápido de selecionar pra ter um nível de dificuldade um pouquinho maior".
- **Medido no banco** (147 pênaltis reais, só um jogador): força de 50 a 80%, 80% de perfeitos e 72% de gols; força de 80% para cima, 39% de perfeitos e 52% de gols. Compensava bater com meia força.
- **Mudou, só no pênalti** (`bands` e `perfSpeed` em `fisica.js` agora recebem o modo): meia-largura do perfeito `(0,16 − 0,09p)/2` (era `(0,26 − 0,18p)/2`) e cursor a `1,25 + 1,2p` varreduras por segundo (era `0,85 + 1,5p`). Bom e normal encolhem junto. Na força média, o tempo para acertar o perfeito cai de 75 para 49 ms; na forte (92%), de 42 para 33 ms.
- **Estimativa** (mesma mão, simulada): perfeito de 80% para ~60% na força média e de 39% para ~31% na forte. Falta conferir com chutes reais.
- A falta ficou idêntica (3.000 chutes comparados). Goleiro e banco não mudaram. Versão do jogo no iframe: `2026-12-21j`.

### 2026-12-21 · Nomes do minigame: chances, série e Apito final
O dono: "as chances ali estão como vida. Não tem nada a ver ser vida, né? Porque ninguém morre no bagulho" e pediu para trabalhar as outras nomenclaturas "pra ficar mais bonitinho". Ele aprovou a proposta ("Pode aplicar aí").
- **vidas → chances** ("Restam 2 chances", "Última chance!"). O ícone continua sendo a bola de futebol. Em "Como funciona", o coração virou bola.
- **run → série** ("Série de pênaltis", "Bater série de pênaltis", "Séries valendo hoje", "Moedas por série"), como na série de pênaltis do futebol. Não usar "rodada", que é a partida real.
- **Fim da run → Apito final**, junto com o apito que já toca. Botões: "Nova série" e "Encerrar série". Aviso ao sair: "Encerrar a série agora? Os pontos que você já fez ficam valendo."
- **Treino livre (sem prêmio) → Treinar (sem moedas)**. No fim: "Treino: sem moedas".
- O resto ficou como estava: GOL!, DEFESA!, NA TRAVE!, NA BARREIRA, PRA FORA, Rei do Pênalti, Rei da Falta.
- No código e no banco, os nomes continuam `lives` e `run`. Versão do jogo no iframe: `2026-12-21i`.

### 2026-12-21 · Vale só a versão no ar; barras, física da bola e sem insígnia
Respostas do dono às perguntas da revisão do dia:
- **Versão única:** "pode manter só a versão que tá no ar, que é a versão que eu gostei". A versão React Three Fiber (`claude/minigame-arcade-r3f`) está encerrada: não continuar nem juntar.
- **Força do chute:** "fica com barra do jeito que tá".
- **Física da bola:** "tá boa". Encerra a queixa antiga de "a física da bola estranha".
- **Sem insígnia:** "esse modo de jogo não vai dar insígnia". Substitui a insígnia do 1º lugar do ranking semanal (2026-12-20); o Estúdio de cartas não precisa fazer essa arte.
- **Prêmios ficam como estão:** o dono chegou a dizer "por enquanto é só as moedas mesmo", mas, ao ver o que o Arcade já dá (pacote com épica do objetivo semanal, pacotes do 1º ao 3º do ranking e +1 de Garra por dia), decidiu: "isso pode deixar como tá". **Em aberto:** "durante o dia hoje a gente vai elaborar alguma premiação correta para cada run, além das moedas" (assunto do setor Economia).

### 2026-12-21 · Toque: o ponto da bola funciona como um chute de verdade
O dono: "quando eu miro o meu pé mais embaixo da bola, a tendência é a bola ir pra cima, não pra baixo… como se aquela mira fosse uma bola e… aonde eu tô escolhendo a bola é onde que o meu pé vai chutar"; e "independente de eu colocar a mira mais pra cima ou mais pra baixo, tava batendo na barreira".
- **Antes:** o toque no gol era o alvo exato (altura também), e o ponto da bola só mudava o giro; o jogo recalculava a saída para chegar ao alvo, então bater embaixo não fazia a bola subir.
- **Agora** (`contactShot` e `contactPitch` no `fisica.js`; vale no jogo e no servidor):
  - O toque no gol dá só a direção.
  - A altura vem do ponto do pé: embaixo a bola sobe (até ~31°), no meio sai a ~13°, em cima sai baixa (~8°).
  - Da metade de baixo para baixo, a bola leva efeito de cima para baixo (folha seca) e cai depois da barreira. Da metade de cima, quase sem esse efeito, para não passar por baixo da barreira que pula.
  - No lado direito a bola sai para a direita e curva para a esquerda (arco do lado direito); no esquerdo, o contrário.
- **A janela para passar a barreira e entrar** fica na metade de baixo e depende da força. Com chute fraco o ponto certo fica perto da ponta de baixo; com chute forte, mais perto do meio. A janela tem uns 10% a 20% da altura da bola.
- Simulação: mirando o canto tapado pela barreira, nos 5 locais e em 4 forças, a parte de cima e o meio da bola batem na barreira, a janela entra e a ponta de baixo vai por cima do gol.
- A bola da tela ficou maior (136 px) e começa marcada um pouco abaixo do meio. Versão do jogo no iframe: `2026-12-21d`.

### 2026-12-21 · Trave com eco forte (no ar, 3.66.2)
- O dono ouviu as três versões e escolheu a de eco forte: "Gostei da trave com eco ali. Principalmente dos 19 segundos ali do áudio" (no áudio, os 19 s caem na versão B).
- **O que mudou:** o padrão de `post()` em `som.js` passou a `ring` 2,4 s e `eco` 0,9 (antes 1,8 e 0,6).

### 2026-12-21 · Trave com eco e o apito travado no fim da run (no ar, 3.66.1)
- **Apito travado:** o dono reclamou que o som "ficou apitando pi pi pi pi... travado" ao mudar de run na falta.
  - **Causa:** o laço de quadros chama `appEnd()` em todo quadro enquanto a run está no fim. Antes isso só reescrevia o texto; com o som novo, tocava o apito final e o aplauso cerca de 60 vezes por segundo.
  - **Correção:** `app.endShown` faz o fim rodar uma vez por run.
  - **Som mais leve no celular:** o aplauso virou uma gravação de palmas gerada uma vez (antes, até 160 peças de áudio por aplauso), e as vozes soltas da torcida saem a cada 110 ms.
- **Trave com eco:** o dono achou "muito seco", queria um "tum" ecoando, "a trave é uma barra de ferro oca".
  - **O que mudou:** a versão B foi mantida e ganhou o "tum" grave do tubo oco (165–195 Hz, ondulando), com o tubo soando 1,8 s. Entrou um eco do estádio de verdade (repetições a cada 0,16 s que somem e escurecem).
  - **Escolha:** a versão A, eco médio, entrou como padrão. A B (eco forte: `ring` 2,4, `eco` 0,9) foi mandada para o dono escolher; ele escolheu a B (3.66.2, acima).

### 2026-12-21 · Som do estádio: torcida, apito, trave, defesa (sintetizado, sem arquivos; no ar, 3.66.0)
O dono: "desenvolver mais a parte sonora... do chute na trave, da defesa... barulho de torcida, do árbitro apitando na hora de chutar. Pra dar uma ambientação melhor".
- **Como:** tudo sintetizado no navegador (Web Audio), no módulo novo `public/arcade/jogo/som.js`. Não há arquivo para baixar nem licença, e funciona offline. Os sites de sons livres estão bloqueados na sessão na nuvem, e gravação escolhida sem ouvir seria no escuro. Todo som passa por um reverb de estádio (eco gerado) e por um compressor.
- **O que tem:**
  - **Torcida de fundo:** rumor grave mais vozes soltas espalhadas pela arquibancada. Ela baixa na hora de mirar (tensão) e volta com a bola no ar.
  - **Reações:** grito de gol com aplauso, "uuuh" na trave (a altura sobe e cai), "ohh" com aplauso na defesa, lamento no chute para fora e "oh" na barreira.
  - **Apito com bolinha:** antes de cada cobrança, e o apito final (três apitos) no fim da run.
  - **Batidas:**
    - chute, com estalo extra no perfeito;
    - trave, com o metal do tubo ressoando;
    - luva, com o goleiro caindo na grama depois;
    - bola na barreira e nas placas de LED;
    - rede.
  - **Botão de som** no HUD da run, ao lado do Sair. Ele lembra a escolha (`localStorage` `arcade-som`).
  - O som pausa quando o app vai para o fundo. No iPhone com a chave do silencioso ligada, o Safari não toca o Web Audio.
- **Demonstração:** 30 s renderizados com o próprio `som.js`, mandados ao dono antes de subir.
- **Ajuste do mesmo dia:** o dono gostou da maioria, mas pediu trave e rede mais satisfatórias ("é bem satisfatório o som da bola batendo na trave"; "o barulho da bola batendo na rede também").
  - **Trave refeita:** estalo seco, o "tonc" da bola e o tubo de alumínio ondulando ("boinnng", com cada modo em duas frequências próximas, 5 a 12 Hz de diferença), mais o eco longo do estádio.
  - **Trave, segunda volta:** o dono achou que ficou "batendo com um martelo num pedaço de ferro" e pediu "uma bola de borracha batendo num pedaço de ferro". Agora a bola é a estrela: um "poing" oco que desce de altura e um baque grave. Por baixo vem o ferro curto e abafado (ajustes `metal` e `ring` em `post()`). O dono escolheu a versão B ("eu gostei da B": ferro soando mais, `metal` 0,8 e `ring` 0,9), e ela ficou como padrão. Subiu na 3.66.0 junto com o resto do som.
  - **Rede refeita:** "tchk" do contato, baque abafado da rede estufando, "swish" de 3,4 kHz descendo a 700 Hz e os fios chacoalhando até assentar.

### 2026-12-21 · Falta com a mira "Toque" (no lugar do gesto)
O dono: "Ainda eu continuo com dificuldade para lidar com a parábola da bola na cobrança de falta… talvez se a gente mudasse essa mecânica de escolher onde eu chuto"; pediu variações para escolher. Testou três (Alvo, Arco e Toque) e escolheu: "Eu gostei da do toque."
- **Toque:** o jogador toca direto no gol onde quer chutar (pode tocar de novo para ajustar) e toca numa bola grande na tela onde quer bater: no lado faz curva, em cima faz cair (folha seca), embaixo faz subir. Depois aperta "Confirmar mira" e seguem as barras de força e de perfeito.
- **Sem ajuda automática:** a folha seca só sai se o jogador bater em cima da bola (`aim.manual` no `fisica.js`; o celular manda `manual` e a action `arcadeKick` repassa só na falta).
- O tracejado mostra os primeiros 5 m.
- Na falta do app vale o Toque. No jogo solto (`/arcade/jogo/index.html`) fica o seletor Gesto, Alvo, Arco e Toque, com o Toque como padrão. O pênalti continua com o gesto.
- **Recusados:** Alvo e Arco ficaram no seletor do protótipo, sem uso no app.
- Versão do jogo no iframe: `2026-12-21c`.

### 2026-12-21 · Pênalti no meio vira aposta; falta com tracejado curto e folha seca pela batida
O dono: "nos pênaltis, todos os chutes no meio o goleiro tá defendendo… no futebol real, às vezes acontece de fazer o gol chutando no meio"; e, sobre a mira ao vivo na falta, "vai ficar muito fácil… queria mais ter esse controle… pra fazer a parábola por cima da barreira… mas também não pode ser tão fácil". Aprovou a proposta: "Pode seguir assim".
- **Pênalti no meio** (migration `20261224120000_arcade_penalty_center.sql`, aplicada em produção em 2026-12-21 com o ok do dono: "pode aplicar"):
  - Vale para chute com |x| ≤ 0,9 m. Antes, bola a menos de 45 cm do goleiro era sempre defesa.
  - Agora o goleiro pode ter pulado para um canto antes do chute. A chance é de 70% no 1º gol e cai até 40% no 8º, vezes um fator da nota da barra (perfeito 1, bom 0,85, normal 0,65, ruim 0,4: no chute mal batido ele espera).
  - Se pulou, é gol. Se ficou, defende como antes; só o chute forte (voo ≤ 0,40 s), alto (≥ 1,5 m) e perfeito passa, em 50%.
  - Base: em pênaltis de elite o goleiro pula em ~94% das cobranças (Bar-Eli et al., 2007).
  - Os cantos não mudaram.
- **Falta:**
  - O tracejado ao vivo mostra só os primeiros 5 m (direção, altura e curva) e some antes da barreira (9,15 m). O anel do alvo continua.
  - A folha seca automática agora depende da batida (`DIP_BY_GRADE` no `fisica.js`): perfeito e bom 100%, normal 70%, ruim 30%.
  - Na simulação (200 faltas por nota, miras altas atrás da barreira), quase nada mudou: perfeito 79% no alvo, bom 63% (era 69%), normal 11% (era 7%), ruim 12% (era 16%). O desvio da barra ruim já mandava a bola por cima. O que deixa a falta difícil agora é o tracejado curto.
- Teste `supabase/tests/arcade/arcade.mjs`, seção 12. Versão do jogo no iframe: `2026-12-21b`.

### 2026-12-21 · Mira ao vivo no gesto (falta e pênalti)
O dono: "tô achando que tá muito difícil de conseguir mirar ali fazendo o gestual"; pediu para deixar a mira mais precisa.
- **Antes:** o alvo e o caminho só apareciam depois de soltar o dedo, e aí não dava mais para corrigir. A curva vinha do ponto mais torto do traço, então qualquer tremida do dedo virava efeito.
- **Agora:**
  - Enquanto o dedo anda, o anel do alvo e o caminho da bola (tracejado, com a curva e, na falta, a folha seca por cima da barreira) acompanham o dedo, um cálculo por quadro. Ao soltar, vale o que estava na tela.
  - A curva vem da média do desvio no meio do traço (de 15% a 85% do caminho), em degraus de 25%.
  - Para desistir, o jogador volta o dedo para baixo e solta.
- O tracejado usa a força de referência (55%). O ponto de chegada é o alvo; a barra de força e a de perfeito continuam mudando o resultado. O servidor segue decidindo cada chute.
- Versão do jogo no iframe: `2026-12-21a`.

### 2026-12-20 · Goleiro por tempo, não por sorteio: máximo de skill gap (no ar, 3.63.0)
O dono: "ainda tá muito bufado o chute no canto do goleiro na falta"; "eu quero o máximo de skill gap possível, menos de sorte"; e pediu para pesquisar a física fora.
- **Pesquisa:**
  - No pênalti a bola chega em ~0,5 s e o goleiro precisa de ~0,6 s para chegar ao canto (Springer, Ger J Exerc Sport Res 2018, doi 10.1007/s12662-018-0506-3).
  - No meio do gol a defesa não depende da velocidade nem da reação; nos cantos depende das duas (Tambusso et al., "Taking the goalkeeper's side").
  - O goleiro pega mais na meia altura que no alto ou no rasteiro (PMC7056909).
  - A barreira tapa a visão, o goleiro demora a sair e defende menos, sobretudo chutes rápidos (PLOS ONE 2020, doi 10.1371/journal.pone.0243287).
- **Antes:** dois sorteios (adivinhou o lado? defendeu?). Nas cobranças dele, uma falta com 18% de força entrou com 42% de chance.
- **Agora:**
  - A defesa é uma corrida de tempo: o voo da bola (`fisica.js`, `planShot().t`) contra a reação mais o mergulho do goleiro. A sorte fica numa faixa de ±0,03 s; 0,2 s de diferença vira de 4% para 97%.
  - A nota da barra muda a leitura do goleiro e o desvio do chute. O desvio é 2,5× maior no pênalti e cerca de 1,4× na falta, então mirar no ângulo sem o perfeito sai ou bate na trave.
- **Números** (chance de gol, do 1º ao 8º gol, se a bola vai no alvo):

  | Pênalti | Chance de gol |
  |---|---|
  | Perfeito e forte, no ângulo | 100% |
  | Perfeito e forte, no canto a meia altura | 97 → 87% |
  | Perfeito com meia força, no canto | 31 → 8% |
  | Bom e forte, no canto | 55 → 31% |
  | Normal e forte, no canto | 31% |
  | No meio | 0% |
  | Chute fraco | quase 0% |

  | Falta do local 1 | Chance de gol |
  |---|---|
  | Rasteiro no canto do goleiro, até perfeito e forte | 7 → 1% |
  | Ângulo dele, perfeito e forte | 83 → 39% (local de 24 m: 66 → 21%) |
  | Ângulo dele, bom | 0–45% (muitas vezes sai) |
  | Por cima da barreira, perfeito e forte | ~100% |
- **Mudou:**
  - Migration `20261223120000_arcade_keeper_timing.sql`, aplicada em produção pela API em 2026-12-20, com ensaio e rollback antes. Ela traz `arcade_save_chance` nova, `arcade_keeper_home`, `arcade_spot_dist`, o `arcade_kick` com `p_t_ball` e a coluna `arcade_kicks.t_ball`.
  - `fisica.js` devolve `t` e tem o desvio novo.
  - A Server Action manda o tempo de voo.
  - No jogo, o goleiro da falta fica a 0,5 m do meio.
  - Teste `arcade.mjs` parte 10 refeito (70/70).
  - Calibração em `cal/sim.mjs`, no scratchpad da sessão (não versionado).

### 2026-12-20 · Tela preta no iPhone: o jogo descarrega ao sair e se recarrega se perder o WebGL (no ar, 3.62.1)
O dono: "Tela do jogo não tá aparecendo, fica tela preta só" (print do iPhone). A lógica seguiu rodando: a run das 20:22 foi jogada às cegas (7 cobranças gravadas). No WebKit do Playwright, nas qualidades baixa e média, o jogo abre normal.
- **Causa provável:** o Next deixa a tela anterior montada e escondida (`<Activity mode="hidden">`) e, com ela, o iframe do jogo anterior e o seu WebGL. O Safari do iPhone fica sem memória de vídeo e tira o contexto do jogo novo.
- **Mudou:**
  - `arcade-player.tsx`: o `src` do iframe é posto num effect e volta para `about:blank` na limpeza; o jogo só existe com a tela visível.
  - `index.html`: em `webglcontextlost`, o jogo se recarrega se o contexto não voltar em 1,5 s. No app, a run aberta é encerrada com os pontos e começa outra.
  - `GAME_VERSION` passa a `2026-12-20b`.

### 2026-12-20 · Barra de 4 faixas, goleiro por nota e posição, servidor calcula o chute e 150 CC por dia (no ar, 3.62.0)
O dono: "a recompensa tá muito baixa... umas 150"; "se eu chutar no canto do goleiro, ele quase nunca defende"; "o que a gente tem que focar é para ter o skill gap"; "que a barra de Perfect fosse mais bem elaborada... o ruim, o normal, o bom, perfeito... uma animaçãozinha... o perfeito ser quase um chute indefensável"; "um chute forte no meio do gol, se o goleiro ficar parado, ele defende... no ângulo ou bem no cantinho, é mais difícil"; "na falta, por cima da barreira... dificulta mais pro goleiro"; "não pode existir trapaça nem se for por uma cancha coin"; e "quero fazer tudo já" (sem pedir mais autorização).
- **Moedas ×5:** 1–2 gols → 5, 3–4 → 10, 5–7 → 15, 8–11 → 20, 12+ → 25; máx. 25 por run e 150 por dia (só runs depois da migration).
- **Barra do perfeito** (prévia aprovada): faixas ruim, normal, bom e perfeito (`bands` em `fisica.js`: perfeito = meia-largura (0,26 − 0,18·força)/2, bom 2,4×, normal 4,4×); o cursor começa num ponto sorteado pelo banco; acertou o perfeito: barra acesa, anel, faíscas, clarão e "PERFEITO!" grande. A barra fica na tela durante a corrida com o cursor onde parou.
- **Goleiro** (`arcade_save_chance`): defesa pela nota, pela força e pela distância da bola até o goleiro parado (no ângulo e no cantinho é mais difícil; no meio ele pega até o perfeito, ~85%). No ângulo do pênalti, do 1º ao 8º gol: perfeito forte 3–4%, perfeito meia força 6–8%, bom forte 18–23%, normal forte 42–51%, ruim forte 62–72%. Falta: o goleiro fica no lado aberto; rasteiro no canto dele ≥ 85% defendido, ângulo dele com perfeito forte ~20%, por cima da barreira com perfeito forte ~1%.
- **Anti-trapaça:** a física foi para `public/arcade/jogo/fisica.js`, usada pelo jogo e pelo servidor. O celular manda só os toques (mira, curva, tempo de cada barra); a Server Action `arcadeKick` calcula força, nota, caminho, barreira e trave e chama `arcade_kick`, que só aceita a chave secreta. O banco sorteia o local de cada falta e o início do cursor (`next_spot`, `next_bar`), recusa toques mais longos que o tempo que passou e marca como suspeita (sem moedas nem pontos) a run com 10+ chutes e 80%+ de perfeitos fortes. Limite que fica: um robô que acerte o tempo dos toques como uma pessoa muito boa ainda passa; a trava de 80% pega o robô perfeito.
- Migration `20261222120000_arcade_skill_gap.sql`, aplicada em produção pela API em 2026-12-20 (ensaio com rollback antes). Teste `arcade.mjs` partes 10 e 11 (67/67).

### 2026-12-21 · Cancha Arcade entra no app: versão atual, tudo junto, runs de 3 vidas
O dono pediu para colocar o minigame no app ("podemos já colocar em prática no app"). Decidiu: entra **esta versão** (three.js, com tudo polido em 2026-12-21), em tela cheia; a versão React Three Fiber (`claude/minigame-arcade-r3f`) fica para depois. Lançamento **tudo junto**: moedas, limite de runs no servidor, servidor decidindo cada chute, ranking e objetivo da semana. Na prévia, o dono corrigiu o modo de jogo: "não ia ser aqueles 5 chutes... a gente ia fazer 3 rodadas e ia ter recorde com pontuação" (vale a decisão das runs de 3 vidas, 3 por dia de cada; o `conhecimento.md` estava com o formato velho e foi corrigido). Prévia em `app/auth/previa/arcade` (temporária). Capas em `public/arcade/`.

### 2026-12-21 · Cancha Arcade no app: banco aplicado, jogo ligado ao servidor
O dono aprovou a prévia ("a prévia tá aprovada"), pediu "o máximo de CanchaCoins por dia" (ficou o teto de **30 CC/dia**, o maior dos dois combinados) e deu o ok para aplicar ("pode aplicar"). Feito:
- **Banco** (migration `20261221120000_cancha_arcade.sql`, aplicada em produção pela API do Supabase e registrada no histórico): `arcade_runs`, `arcade_kicks`, `arcade_start_run`, `arcade_kick` (o servidor decide o goleiro: adivinha o canto de 35% a 65% conforme os gols; chute forte e perfeito no canto quase sempre entra), `get_my_arcade`, `get_arcade_week_ranking`. Moedas por gols da run: 1–2 → 1, 3–4 → 2, 5–7 → 3, 8–11 → 4, 12+ → 5 (máx. 5 por run, 30 por dia). Garra +1 por dia com run que vale. Objetivo da semana (5 dias) dá pacote faixa B com épica garantida. Recusa chute com menos de 1,5 s, fora de ordem ou na run de outro. Sair no meio gasta a run. Teste `supabase/tests/arcade/arcade.mjs`.
- **Segunda migration** `20261221130000_arcade_garra_and_ranking.sql` (**aplicada em produção em 2026-12-20**, com o ok do dono: "pode aplicar na minha"): `get_my_arcade_days` (Garra na Loja) e o prêmio do ranking semanal de cada run (1º Pacote Destaque, 2º e 3º Pacote Pelada; pago na 1ª run da pelada depois que a semana fecha). ~~A insígnia do 1º lugar espera a arte do Estúdio de cartas.~~ (sem insígnia desde 2026-12-21)
- **App:** o jogo mora agora em `public/arcade/jogo/` (cópia do protótipo com o modo `?app=1`; o Three.js é copiado do `node_modules` no `postinstall`, `scripts/copy-three-arcade.mjs`). A página `/arcade/jogar` abre o jogo num iframe e leva cada cobrança ao servidor (`app/arcade/_actions/arcade.ts`); o jogo calcula a mira antes do contato, espera a resposta e obedece: o goleiro voa para onde o servidor mandou e, se a física ia entrar numa defesa ou trave, a bola bate na luva ou na trave antes da linha. A dificuldade visual sobe com os gols (goleiro 55, 75, 92). Página `/arcade` (runs, recorde, objetivo da semana, Rei do Pênalti e Rei da Falta), botão "Arcade" no cabeçalho com bolinha e balão da primeira vez, slide na Home, linha em "Como ganhar CanchaCoins" e as moedas no saldo (`getLeague`). Só esta pasta aceita ser aberta em iframe, e só pelo próprio site (`next.config.ts`).
- **Risco que fica:** quem mexer no código pode mandar sempre a mira perfeita; o goleiro ainda pega ~10% e o teto segue 5 CC por run e 30 por dia.
### 2026-12-21 · Rede mais solta, barreira sem gorro e resolução maior
O dono: "pode tirar esse gorro... ficou fora da cabeça"; "a rede... ainda acho que ela tá muito rígida, ainda tá muito elástica... dá pra deixar ela mais solta"; "a gente vai aumentar a resolução, mesmo que pese um pouco no celular".
- **Rede mais solta:** os valores padrão de `rede.js` mudaram:
  - folga 3% → 6%;
  - fio 1200 → 750 N/m;
  - amortecimento 0,995 → 0,99;
  - devolução para a bola (`ret`) 1 → 0,6;
  - volta máxima (`bounce`) 0,25 → 0,15;
  - borda cede mais (`give`) 60 → 40.
- **Resultado medido (`gab.js`):**
  - o bolso afunda 39–70 cm (antes 32–66);
  - a bola sai da rede a ~1 m/s (antes até 8);
  - a rede para em 1,1–1,9 s.
- **Vazamento:** 0 bolas atravessaram (113 gols com 4 passinhos, 123 com 2).
- **Barreira:** saiu o gorro; ficam o suéter de Natal e a barba branca.
- **Resolução:** a qualidade média vai até 2x a tela (era 1,5x), como a alta. Pesa mais no celular; a qualidade adaptável continua de rede de segurança.

### 2026-12-21 · Barreira de Natal, sem um boneco entrar no outro
O dono: "tem que tomar cuidado para um não entrar dentro do outro... um passando por dentro do outro" e "pra fazer da barreira uma roupinha de Natal".
- **Por que se atravessavam:** a barreira usa a animação parada do goleiro (pernas abertas, quase 0,6 m para cada lado), e essa animação faz o quadril escorregar para os lados. Cada boneco estava num momento diferente dela, a só 0,46 m do vizinho.
- **Correção:**
  - Depois da animação, os ossos são puxados para a postura de barreira (`wallPose`): pés a 12 cm do centro e mãos na frente do quadril.
  - Cada boneco é recentrado no lugar dele a cada quadro.
  - O espaço entre os centros passou a 0,54 m (`WALL_GAP`). A folga mínima medida entre vizinhos ficou em ~3 cm. A colisão da bola usa os mesmos pontos.
- **Roupa de Natal:**
  - Suéter vermelho com flocos de neve, faixa de tricô com pinheiros e bolinhas douradas, e barra listrada de bengala.
  - Punhos e luvas brancos, calça verde-escura, barba branca (sem cabelo) e gorro de Papai Noel que segue a cabeça.
  - As cores vêm de uma paleta por parte (`uPal`), porque a geometria é a mesma do goleiro e as cores nos vértices são dele.

### 2026-12-21 · Uniforme do goleiro do evento (Destino), feito em código
O dono não gostou das artes do Gemini (uniforme e escudo) e pediu para fazer aqui, com uma camisa de goleiro verde (Liverpool) de referência e "as runas do destino" nos detalhes.
- **Camisa:** estampa desenhada em canvas, só com a ideia da referência e sem nenhuma marca real: verde `#13785c` com estilhaços brancos (traços e triângulos), faixa verde-escura embaixo com runas do Destino brilhando e listras brancas nos ombros.
- **Escudo, número e cor por nível:** escudo Quadra vazada no peito; número 1 e runas embaixo da gola nas costas. Escudo, número e contorno mudam de cor com o nível (55 prata, 75 lima, 92 dourado).
- **Resto do uniforme:** punho e gola verde-escuros, calça verde-escura, luvas escuras.
- **Como a estampa acompanha o corpo:** cada ponto do boneco guarda a posição com o goleiro em pé (`kitCoords`: atributos `aKitP` e `aReg`). A frente e as costas se separam pela linha quadril-pescoço, porque o goleiro fica inclinado.
- **Mês seguinte:** troque `KIT_EV` e o desenho em `kitPrint`.

### 2026-12-21 · Bola com o anel e assentada na grama
O dono: "parece que a bola tá meio que flutuando por cima da grama... tem a sensação que ela tá deitada, tá sobre a grama" e mandou a foto de uma bola com um círculo grande como "referência de design que eu quero pra bola... igual da Total 90 com esse círculo".
- **Bola nova:** branca, com um anel largo de cada lado (contorno preto por dentro e listras lima, esmeralda e verde-escuro), a marca Quadra vazada no centro do anel e sulcos em V no couro. Textura 2048×1024. Antes do chute o anel fica virado para a câmera.
- **Na grama:** parada, a bola afunda 1,5 cm visualmente (a física não muda) e os fios cobrem a parte de baixo. A grama embaixo e em volta fica escura (sombra de contato no shader, que some quando a bola sobe).
- **Marca do pênalti:** passou a ter 22 cm, desenhada nítida no shader; antes ficava borrada e maior que a bola.
- **Qualidade média:** a resolução foi de 1 para até 1,5 (no celular a grama e a bola saíam borradas). Se pesar, a qualidade adaptável desce sozinha.

### 2026-12-21 · Gramado com fios de grama em pé
O dono: "o gráfico do gramado tá meio ruim... parece que é um piso verde, que não tem textura de grama... queria que fosse mais realista, numa resolução maior".
- **O que deixava chapado:** o reflexo das luzes de trás do gol cobria o campo de um cinza-azulado. O chão agora quase não reflete (`MeshPhysicalMaterial`, `specularIntensity` 0,22) e ficou verde de verdade.
- **Fios em pé:** 8 camadas finas de 3 cm por cima do chão (`gramaFios` em `blender/gramado-three.js`), num pedaço de 40 m que segue a câmera. Cada célula de 1,6 cm tem um fio que afina até a ponta, com o pé na sombra e um balanço leve.
- Os fios ficam baixos onde a grama está gasta (marca do pênalti) e ficam brancos em cima das linhas.
- **Sem serrilhado nem faixa escura:** os fios somem sozinhos quando ficam menores que uns 2 pixels na tela (longe ou de lado).
- **Peso:** desligados na qualidade baixa; a qualidade adaptável desce sozinha se o celular não der conta.

### 2026-12-21 · Placas do estádio: Cancha Club e o evento do mês, feitas em código
O dono: "das placas de publicidade dá pra você mesmo fazer... o Cancha Club a gente coloca logo e o nome do Cancha Club ali na placa, que vai ser o principal... intercalando com o evento do mês, que é o Destino... não precisa do Gemini". O goleiro, a bola e a barreira personalizados virão de artes do Gemini que o dono vai mandar (uniforme como peças soltas aplicadas no boneco atual; bola como um gomo repetido nos 6).
- Placas atrás do gol: **Cancha Club** (marca "Quadra vazada" em lima e o nome em neon) intercalada com o **evento do mês** (Destino: verde-esmeralda `#34d399`, runas como na capa dos pacotes, "EVENTO DE DEZEMBRO"). A cada 6 s cada placa passa para a próxima arte, como LED de estádio.
- A faixa de LED de cima (entre os anéis da arquibancada) segue o mesmo padrão, no lugar do antigo "CANCHA CLUB / TEMPORADA 2026": o dono pediu porque o celular em pé, o jeito mais usado, mostra essa faixa bem no alto da tela. Uma placa inteira fica no meio da tela e troca junto com as de baixo.
- O evento fica numa linha só (`EVENTO` no `index.html`): trocar o nome, a frase e a cor no mês seguinte.

### 2026-12-21 · Bola quica como de campo, placas com mais neon e torcida caprichada
O dono: "tá muito parecendo uma bola de coco... bola de futsal, que não quica... quando eu chuto no travessão a bola meio que morre embaixo; o certo seria ela quicar e voltar na rede de cima... nada muito exagerado"; "um pouquinho mais de neon naquelas placas... dar uma caprichada na torcida".
- **Quique no chão:** a grama devolve 55 a 78% da velocidade (antes 45 a 72%), menos quanto mais forte a pancada. Medido: solta de 2 m, a bola volta **0,97 m** (antes 0,66 m); no travessão a 90 km/h ela quica e sobe até o teto da rede (antes subia 0,72 m e morria embaixo). A rede segue igual (afunda 37 a 65 cm).
- **Neon:** letras das placas, do muro e da faixa com halo, um pouco mais de brilho e um filete lima fino em cima das placas, do muro e embaixo da faixa.
- **Torcida:** bonecos com ombros e luz de cima, camisas listradas do time, cachecóis (alguns erguidos), bonés e cabelos variados, celulares acesos (brilham à noite) e mais bandeiras; um pouco menos desfocada e menos cinza.

### 2026-12-21 · Sem batedor, goleiro de uniforme por nível e bola nova
O dono: "a física da rede finalmente ficou boa... dá pra gente criar uma persona pra ele... botar uma roupinha... Eu gostei da versão só da bola... dá pra gente eliminar o jogador que chuta naquela versão do celular deitado... quero deixar a bola mais bonita... parece que ela tá pequena".
- **Batedor removido** em pé e deitado: a bola sai na hora do chute. `?batedor=1` ainda mostra, só para teste.
- **Goleiro com uniforme** (o boneco segue sem rosto): camisa de manga longa com detalhe no antebraço e na gola, calça, chuteira e luvas, pintados pelo osso que move cada parte. O capuz do moletom do modelo deixou de ser desenhado (no goleiro e na barreira). Cores: **55** grafite com antebraço e luvas brancas; **75** preto com lima; **92** preto com dourado. O contorno de luz ficou bem mais fraco, para o uniforme aparecer.
- **Bola nova "Cancha":** 6 gomos curvos (como as bolas de Copa recentes), cada um com uma faixa em bumerangue lima ou preta, costura em baixo-relevo e verniz. **14% maior** que a oficial (25 cm em vez de 22), para ler melhor no celular; o voo usa o tamanho oficial, então a curva e a velocidade não mudam. A rede continua igual (afunda 29 a 61 cm).

### 2026-12-21 · Ajustes da madrugada: teto da rede, linhas do gramado e celular lento
O dono: "pode fazer sem me perguntar mais nada... eu quero ver só o resultado amanhã". Feito sozinho, só na branch do protótipo:
- **Teto da rede não pula mais acima do travessão.** Com a folga de 3%, o teto cede 23 cm em repouso; quando a bola puxa o fundo para trás, ele esticava e chicoteava até 28 cm acima do travessão (aparecia como um calombo). Agora sobe no máximo 5 cm. O fundo afunda igual (31 a 61 cm); 123 gols, 0 atravessaram.
- **Linhas e marca do pênalti** com tinta um pouco abaixo do branco puro: à noite, com o brilho, estouravam.
- **Celular lento:** com o processador 4× mais lento (simulado), a rede acordada custa ~7 ms por quadro. Na qualidade baixa (que o jogo escolhe sozinho se engasgar), a rede passa a calcular com metade dos passinhos: ~1/3 mais barata, mesmo jeito de balançar, 120 gols e 0 atravessaram. Falta medir num celular de verdade.

### 2026-12-20 · Rede "cama elástica", estádio à noite, goleiro manequim e efeitos (etapas A, B e C)
O dono: "A rede não tem movimento nenhum... parece uma caixa quadrada... imagina uma cama elástica, que vai e volta". Depois aprovou o plano em 3 etapas: "Pode fazer... A câmera lenta deixa fora... pode deixar 2026, mas a gente muda conforme mudar o ano depois."
- **Por que a rede parecia dura:** fios 1,5% mais curtos que o vão (rede esticada, só afundava um cone no ponto da bola), bordas rígidas, a volta da bola cortada, amortecimento alto, desenho em linhas retas e luz que ignorava a superfície; e o estádio claro e colorido escondia a profundidade.
- **Etapa A (rede):** fios 3% **mais longos** que o vão (folga), diagonais fracas, bordas que cedem um pouco para fora, a bola empurra uma "cúpula" de raio 2,2× o dela (a rede inteira estufa, não só o ponto), volta da bola limitada a 25% da entrada, amortecimento 0,995. Desenho curvo (Catmull-Rom), luz pela superfície e os fios esticados brilham. Painel `?debug=1` com os ajustes ao vivo e "Copiar valores".
  - Medido: afunda 34 a 59 cm, mexe 4,5 a 8,6 m² de rede (2,5 a 4× a anterior), balança e para em 1,7 a 2,8 s; 125 gols, **0 atravessaram**; 275 µs por passo acordada (no computador, ~50% mais que a anterior; falta medir no celular).
- **Etapa B (visual):** estádio à noite (neblina, refletores, torcida escura e desfocada), placas de LED escuras com letra acesa (piscam lima no gol), faixa "TEMPORADA 2026" (trocar quando mudar o ano). **Batedor escondido em pé** (aparece deitado; `?batedor=1|0` força). Goleiro e barreira viram **manequins foscos sem rosto** com contorno de luz pelo nível: 55 prata, 75 lima, 92 preto e dourado; leve agachar/esticar no impulso e rastro de luz nas mãos no mergulho. Brilho (bloom) com qualidade baixa/média/alta, que baixa sozinha se o celular engasgar (`?q=low|medium|high`).
- **Etapa C (efeitos):** "Rastro" virou uma fita branca que fica lima perto da bola; tufos de grama no chute e nos quiques fortes; tremida de câmera curta (50 a 80 ms) na rede e na trave; sons novos de trave, luva, quique e torcida (sintetizados, sem arquivo).
- **Fora:** câmera lenta. **React Three Fiber** fica para quando o minigame entrar no app (outra sessão já faz isso em `claude/minigame-arcade-r3f`); o protótipo segue em three.js puro. Física da bola continua a cada 1/360 s (a 1/60 s a bola de 96 km/h atravessa a rede).

### 2026-12-20 · Rede refeita do zero: tecido simulado fio a fio (`rede.js`)
O dono: "A rede ficou ridícula ainda... a bola tá até passando pela rede... Faz com three.js aí mesmo e tenta colocar mais fotorrealismo, textura de tecido... que capte o movimento da rede, que respeite a física da bola."
- **Física:** módulo novo `rede.js`, tecido XPBD com nó a cada 24 cm (desenho a cada 12 cm, interpolado). Fios só puxam (não empurram), 1,5% mais curtos que o vão (rede esticada), com gravidade de verdade; corda de cima, amarras das laterais e estacas do chão são molas firmes. A **bola entra no mesmo cálculo** (0,43 kg) e bate nos **triângulos** do tecido, não só nos nós, por isso não passa mais entre os fios; ela empurra a rede e a rede empurra de volta, sem estilingue (a volta é limitada).
- **Visual:** cada fio é uma corda desenhada (espessura mínima de ~1 px, sem tremer), com torção, brilho de polietileno, nós e a sombra da malha no gramado.
- **Medido:** afunda 21 a 53 cm, para em 2,3 a 3 s, bola volta a 1,3 a 1,7 m/s (gabarito do Blender: 25 a 55 cm, 2,8 s, 1,4 a 2,8 m/s); **0 de 116 gols atravessaram**; 174 µs por passo com a rede acordada e 53 µs parada (no computador; falta medir no celular); sem erros no console.
- Ajuste pela URL: `?rede={"k":2500,"pre":0.015,...}`. Para testes: `window.__cam` (câmera fixa) e `window.__pause` (para o relógio).

### 2026-12-20 · Batedor, rede e gramado feitos no Blender entram no protótipo
O trabalho da madrugada (branch `claude/minigame-blender-madrugada`, `blender/RELATORIO-madrugada.md`) foi juntado e encaixado no `index.html`:
- **Batedor:** 5 chutes em `assets/batedor.glb` (mesmo esqueleto do `jogador.glb`), escolhidos pela mira: pênalti no canto esquerdo (`pen_left`, aim.x < -1,1), no direito (`pen_right`, parte bem mais aberto) e no meio forte (`pen_center_power`); falta com curva (`fk_curl`) ou sem curva (`fk_power`). Ele espera parado onde o clipe começa (`idle_raiz` do `batedor.json`) e se ajeita quando a mira é confirmada; os clipes tocam 1,2x mais rápido (contato de 0,6 a 0,9 s no pênalti, 1,3 a 1,5 s na falta). Conferido: o pé chega na bola nos 5. Sem o arquivo, volta ao chute antigo. No link de teste o `.glb` é anexo (`/_blob/5f17c3fc…`).
- **Rede:** valores do `rede-gabarito.md` testados um a um: fio 2% mais curto (`slack 0.98`), `NET_K 0.5`, nó de 5 g; o resto igual. Medido no jogo: afunda 37 a 67 cm, para em 1,5 a 2,7 s, bola volta a 0,6 a 1,8 m/s; 0 de 119 gols atravessaram. Depois do gol, a bola no chão perde velocidade perto da linha (não rola para o campo). Para testar outros valores: `?rede={"k":0.35}` na URL.
- **Gramado:** `materialGramado` (`blender/gramado-three.js`) no lugar do canvas; as linhas viraram um plano transparente 2 mm acima.

### 2026-12-20 · O minigame se chama Cancha Arcade
Nome aprovado pelo dono para o minigame no app. Entrada: botão "Arcade" no cabeçalho e slide na Home (detalhes em `setor-interface/decisoes.md`).

### 2026-12-20 · Runs separadas de pênalti e de falta; épica por semana e lendária por mês por garantia
O dono quer "tirar pelo menos uma épica por semana e uma lendária no mês... de certeza", e aprovou ("acho que dá pra gente fazer assim"):
- **Duas runs separadas,** Run de Pênalti e Run de Falta, cada uma com 3 vidas e dificuldade própria (pênalti: goleiro adivinha mais, reage mais rápido; falta: goleiro, distância, ângulo e barreira). **3 runs de cada por dia** valendo prêmio, treino livre à vontade. Dois recordes e dois rankings semanais na pelada ("Rei do Pênalti" e "Rei da Falta").
- **Certeza vem de garantia, não de moeda:** cada dia em que o jogador joga as runs dá +1 de Garra (a barra de 50 que dá o Pacote Lendário; ativo enche uma vez por mês), e um **objetivo semanal do minigame** (ex.: jogar em 5 dias da semana) dá um pacote com **uma épica garantida**. CanchaCoins por pontuação continuam, num teto de ~30 CC por dia (faixas a calibrar).
- Tudo isso mexe no banco de produção (pacote novo, Garra do minigame, objetivo semanal): fica para quando o minigame entrar no app, com a Engenharia e o SQL antes.
- No app, o minigame terá um lugar próprio na navegação, com o jogar e o ranking dentro, para "não ficar poluindo" o resto (setor Interface).

### 2026-12-20 · Modo oficial: run de fliperama com 3 vidas, ranking da pelada e pontuação à prova de trapaça
O dono aprovou: "gostei da ideia das 3 vidas... essa pode ser oficial nossa". Regras:
- **Run:** 3 vidas, cobranças alternando pênalti e falta; gol soma pontos, erro tira uma vida. A dificuldade sobe sozinha dentro da run (goleiro, distância e barreira), igual para todo mundo; não há fácil/médio/difícil.
- **Pontos por gol (proposta, a calibrar nos testes):** 100 × fase + perfeito +50 + força até +50 + canto até +50 + falta por cima da barreira ou com curva +50, com multiplicador de sequência que zera no erro.
- **Goleiro:** chance de adivinhar o canto sobe com a fase (~35% → ~65%); chute forte e perfeito é quase indefensável, chute fraco ou fora da faixa ele alcança.
- **3 runs que valem por dia**, treino livre sem prêmio. CanchaCoins **escalonadas pela pontuação** de cada run, teto de 15 CC por dia ("quanto maior a pontuação, maior a quantidade... seria o mais justo"). Faixas propostas na Economia.
- **Ranking só dentro da pelada, entre os amigos.**
- **Segurança máxima** ("não quero que seja possível alterar a pontuação"): o servidor é quem decide o resultado de cada chute; o celular só manda o gesto e mostra a animação. Desenho na conversa de 2026-12-20; é da Engenharia quando o minigame entrar no app.

### 2026-12-20 · Os quatro focos do polimento e a sessão do Blender de madrugada
O dono definiu o que polir: (1) rede realista como nos vídeos de console; (2) batedor com chute e posição diferentes para cada canto: hoje "ele faz a mesma animação, aquela chapada", e no canto aberto "parece aqueles caras que não sabem jogar bola"; (3) física da bola; (4) gramado realista ("dá outra cara já pro nosso minigame"). No gol, só um zoom na rede, sem câmera lenta (feito). Goleiro novo e bola nova ficam para depois. O Blender roda numa sessão no PC do dono, de madrugada, sem perguntas, com o prompt em `docs/prototipos/minigame-chute/blender/PROMPT-madrugada.md` (rede como gabarito, 5 chutes do batedor, texturas de gramado), na branch `claude/minigame-blender-madrugada`.

### 2026-12-20 · Sem replay nem câmera lenta; 5 pênaltis e 5 faltas por dia
O dono: "nem quero replay na real... até aquela câmera lenta na hora que a bola bate na rede, acho que nem precisa... quero que seja um minigame". O plano é dar 5 pênaltis e 5 faltas por dia por usuário, com recompensa maior para quem faz mais gols. O foco é deixar satisfatória a cobrança: animação do batedor, rede, física da bola e gramado. Feito: tirada a câmera lenta do gol e a troca para o ângulo de replay; a mesma câmera segue a bola até a rede e a próxima cobrança vem em 2,4 s (antes 3,4 s).

### 2026-12-20 · Rede reta mas solta (meio-termo) e pergunta sobre o Blender
O dono achou a rede tracionada dura demais: "simplesmente ela não se mexe, parece uma caixa quadrada". Meio-termo: a forma de repouso continua a caixa reta, mas com 4% de folga no fio, mola mais fraca (`NET_SPRING = 0.0025`), fio mais elástico no jogo (`NET_K = 0.2`) e a rede pesando 30% (é leve e tracionada). Teto cai ~4 cm parado; chute forte afunda até 60 cm, com ~5 m² de malha se mexendo; 0 de 123 gols atravessou. O dono perguntou se dá para usar o Blender (como na cortina da premiação) para chegar no fotorrealismo; resposta e opções na conversa de 2026-12-20.

### 2026-12-20 · Rede reta e elástica (substitui a "rede folgada como tecido")
O dono não gostou da barriga no teto da rede, perto do travessão: "a bola bate ali, ela meio que morre na rede... queria uma rede mais elástica e mais retinha... mais quadrada", com base nos vídeos de console. Nos quadros dos vídeos, a rede parada é uma caixa reta (teto plano, fundo reto) e só a região do impacto estufa. Feito: fio levemente tracionado (0,5% mais curto que o vão, antes 16% de folga) e uma mola leve em cada nó que puxa de volta para a caixa reta (`NET_SPRING = 0.01`): parada, o teto cai 0 cm (antes 15 a 21 cm); batida, estufa até ~50 cm e volta balançando. Menos atrito entre bola e malha (a bola não "morre": bate, a rede devolve e ela cai). Fio estica no máximo 25% (com 40% a diagonal do quadrado deixava a bola passar). A rede estufa no máximo 1 m, e depois do gol a bola não passa desse limite. Em 123 gols de teste (inclusive força máxima nos cantos de cima e chutes rasteiros), nenhum atravessou a rede; a versão anterior deixava passar alguns por baixo.

### 2026-12-20 · Falta: câmera fechada no gol e mira de volta ao ponto do dedo (substitui a mira 2,5x)
O dono testou a mira 2,5x e não gostou: "a mira nem vai mais pra cima do gol... jogo a mira lá pra cima e ela vai no meio do gol". Quer o meio-termo: dar para fazer gol por cima da barreira, mas mirar alto demais ir por cima. Feito: a mira voltou a cair onde o dedo termina; na falta a câmera fica atrás e um pouco à direita do batedor e fecha o quadro (como nos vídeos de console que o dono mandou), com a bola embaixo e o gol inteiro em cima: o gol passou de ~70 para ~105 px de altura no celular. A folha seca automática só entra quando a mira está no alto (1,75 m para cima) e é mais fraca. Medido nas 5 posições, força média: mira abaixo de ~1,75 m bate na barreira, de ~1,75 a ~2,35 m entra, acima de ~2,4 m vai por cima. Com força máxima a faixa é bem estreita.

### 2026-12-20 · Falta por cima da barreira: mira menos sensível e folha seca automática
O dono achou "muito difícil selecionar o alvo" para passar por cima da barreira: "ou vai por cima do gol ou bate na barreira". Medido: da falta, o gol inteiro tinha ~70 px de altura na tela e a faixa entre a barreira e o travessão uns 10 px; e por cima da barreira só entrava com força até ~25% (de 50% para cima, 100% batia nela). Feito: (1) na falta a altura pede um gesto 2,5x mais longo (`FK_VGAIN`), o gol passa a ocupar ~140 px; (2) quando a mira está atrás da barreira e o chute bateria nela, o jogo dá efeito por cima (folha seca, até ~50 rad/s) até a bola passar, e mostra "folha seca" na velocidade. Resultado nas 5 posições: força baixa e média entram por cima com folga; força máxima só numa faixa estreita perto do travessão (de propósito: bomba é para o canto do goleiro).

### 2026-12-20 · Rede folgada como tecido (referência: vídeo de mod de rede de console)
O dono mandou um vídeo gravado da TV com um mod de rede para jogo de console ("queria algo igual, a sensação de que a bola tá indo num tecido"). O que se vê nos quadros: rede bem folgada que embrulha a bola como uma meia (ponta no lugar da bola), sem estaca no chão (pende como cortina e balança para fora) e balanço longo depois do gol. Feito: 16% de folga no fio (antes 7%), rede solta embaixo (presa só nas traves, no travessão, nos postes de trás e na corda de cima do fundo), menos amortecida e mais tempo de cena depois do gol (3,4 s). Num chute forte a rede estufa até 1 m; os gols continuam dentro dela.

### 2026-12-20 · Rede com fluidez de mod de console e bola descendo com a rede
O dono mandou um vídeo de um mod de rede de jogo de console (YouTube; o Claude não consegue abrir vídeo, e o YouTube é bloqueado neste ambiente) e pediu "essa fluidez no movimento da rede" e a bola "batendo na rede e descendo junto com o movimento da rede". Feito: atrito entre bola e malha (a bola presa vai junto com a velocidade dos fios), rede menos amortecida (a onda corre pela malha), fio um pouco mais firme (`NET_K = 0.2`) e nó mais leve (12 g). No teste, a bola fica presa uns 0,4 s e desce com a rede. Depois do gol a cena dura 2,8 s (antes 1,9) para dar tempo de ver.

### 2026-12-20 · Bola alta furando o teto, falta fraca em balão e goleiro parado
- **Teto da rede:** o dono viu "quando o chute vai na parte de cima do gol, dentro do gol, parece que fura a rede e passa a bola por cima". Causa: o teto caía até a altura da bola e o fio elástico deixava o quadrado abrir. Agora cada fio estica no máximo 25% (até aí é elástico), e a rede tem lado de dentro e de fora: a bola que entrou pelo gol só empurra a rede para fora. Em 90 gols altos de teste, nenhum furou. A rede devolve a bola devagar (no máximo 3 m/s).
- **Falta fraca:** "quando eu bato bem fraquinho ele chuta a bola pra cima... eu queria que fosse um chute mais colocado". Na falta a força vai de 72 a 126 km/h (antes começava em 50 km/h e precisava de balão para passar a barreira). A altura máxima média do chute fraco ficou em ~3,2 m.
- **Goleiro na bola que cai:** ele decidia pelo ponto onde a bola passava na frente dele; a bola que passa alta ali e cai no gol ele "só olhava". Agora decide pelo ponto em que ela cruza a linha do gol.
- O dono ainda acha "a física da bola estranha"; falta saber o quê.

### 2026-12-20 · Rede mais elástica
O dono achou a rede "um pouco dura quando bate a bola nela" e pediu "uma rede mais flexível, com tecido mais elástico". Agora o fio estica como elástico (cada passo corrige só 9% do esticão, `NET_K = 0.09`; o formato de repouso é calculado com o fio firme) e a rede pode afundar até 1,3 m. Nos testes, um chute forte estufa a rede de 0,6 a 0,75 m (antes 0,3 m) e todos os gols ficam dentro dela.

### 2026-12-19 · Rede de estádio de Copa, física da bola medida e gol só dentro do retângulo
- **Gol:** o dono viu chute para fora contando como gol ("o gol tem que ser a bola entrando dentro do retângulo"). Causa: valia qualquer bola atrás da linha dentro da largura e da altura do gol (a que passava por cima e quicava atrás virava gol). Agora só vale se a bola cruzar a linha entre as traves e abaixo do travessão.
- **Goleiro no ar:** a altura extra do mergulho ficava para sempre; agora sobe até a defesa e cai com a gravidade.
- **Chute direto sem barras:** o toque só conta 0,3 s depois da barra aparecer e nunca com o dedo ainda no gesto.
- **Rede:** o dono quer "aquela padrão FIFA, das Copas do Mundo, quadradinha, sem a estrutura de ferro por trás, que dá aquela sensação de movimento". Feita: malha quadrada de 12 cm com fio grosso (textura), funda (2 m), presa nas traves, no chão e em dois postes atrás do gol, com 7% de folga para cair e estufar. A bola refaz o caminho em passos de 2 cm perto da rede para não atravessar, e a rede só freia a bola, nunca acelera. Pesquisa: não há biblioteca de rede que valha a pena (knit.js, three-pbd são pequenas); seguimos com o método próprio.
- **Bola:** arrasto que cai acima de ~55 km/h (Cd de 0,45 para 0,2), curva pela medida do giro (Cl até 0,35), giro que o ar freia, chapada de 1 a 3 Hz e quique com atrito na grama (desliza e depois rola). Números de Asai, Goff, Hong e Carré (em `referencias.md`). Equilíbrio no teste de chutes perfeitos: 77/73/77% de gols contra goleiros 55/75/92 (o nível do goleiro ainda quase não muda nada; o ajuste de dificuldade continua pendente).

### 2026-12-19 · Batedor, goleiro e barreira com o personagem do Mixamo
A sessão do PC baixou pelo MCP o personagem Adam e 7 movimentos (`mixamo/jogador.glb`, 1,1 MB). No jogo: o batedor corre e chuta com o movimento de pênalti e a bola sai quando o pé encosta; o goleiro escolhe entre mergulho, defesa baixa e encaixe (e o lado) para levar as mãos ao ponto que a física pedia, então o equilíbrio continua o mesmo; a colisão do goleiro segue os ossos do corpo; a barreira são 4 do mesmo personagem. Se o modelo não carregar, voltam as cápsulas. O pulo do goleiro (`gk_jump`) ficou de fora porque ele corre 4 m para a frente. Falta: uniforme de futebol (hoje é moletom) e o ajuste de dificuldade, esperando o ok do dono.

### 2026-12-19 · Mixamo pelo MCP, instalado no PC do dono
O dono quer bonecos "mais fotorrealistas" e pediu um MCP para o Claude baixar do Mixamo, revisado antes de instalar. Escolhido o `V1xel/mixamo-mcp` (Playwright, ~1.200 linhas): revisado na versão `8bdb0a3`, sem nada malicioso (só abre o mixamo.com; sem comandos do sistema nem envio de dados para outro lugar). Roda **no PC do dono**, porque o login da Adobe é num navegador visível. Instalação com versão travada, duas travas nos valores das ferramentas e o login salvo fora do repositório: `docs/prototipos/minigame-chute/mixamo/instalar-mixamo-mcp.sh`.

### 2026-12-19 · Ambientação de jogo de console e batedor chutando a bola
O dono mandou três prints de cobrança de pênalti de jogos de console como referência: "quero que seja esse nível de ambientação; não precisa ser essa qualidade de gráfico". Pediu também **o boneco chutando a bola**: "só jogar a bola com o dedo dá a impressão de que você está jogando a bola com a mão". E achou o goleiro "muito tosco, um bonecão de plástico": o corpo e o movimento precisam ficar mais realistas. Feito: estádio com dois anéis de torcida, cobertura com refletores, faixas, placas de LED, fotógrafos e seguranças atrás do gol, gramado com faixas de corte e desgaste; câmera de transmissão (atrás da bola, batedor à esquerda) que funciona em pé e deitado; batedor que corre e chuta, e a bola só sai quando o pé encosta nela. O corpo realista (do batedor e do goleiro) fica para o modelo com esqueleto e movimentos capturados (Mixamo, gratuito, baixado pelo dono no PC).

### 2026-12-19 · O chute volta a ser o gesto na tela, com barra de força e de perfeito
Na 2ª versão o jogador escolhia o ponto do gol com uma mira e uma flecha. O dono achou fácil demais: "eu escolho onde no gol que eu quero bater, e não era essa a ideia". Agora: **o gesto do dedo diz para onde vai a bola** (direção, altura e curva, sem mira na tela, a precisão do dedo é a dificuldade), **a barra de força diz a força** (o gesto não controla a força, porque "fica ruim de controlar") e **a barra de perfeito** dá o erro, mais difícil quanto mais força.

### 2026-12-19 · Setor criado
Pedido do dono: um setor para a administração do minigame, que recebe todas as atualizações dele e escolhe o modelo certo para cada tarefa. Skills de Three.js, física, câmera, game feel e Blender instaladas no projeto no mesmo dia.

### 2026-12-19 · Medidas do futebol de campo
Antes o protótipo usava o futsal. O dono: "o Cancha não engloba só futsal, a ideia é ser para todas as modalidades; o futebol de campo é o mais popular".

### 2026-12-19 · Goleiro com movimento e pulo na hora certa
O dono achou o goleiro "um bonecão de plástico, todo duro", e no goleiro 92 a bola lenta quicava e passava por cima porque ele já tinha caído. Goleiro refeito com articulações e com o pulo calculado para chegar junto com a bola. A cara de gente de verdade fica para o modelo 3D no Blender.

### 2026-12-19 · Começo: minigame de pênalti e falta, fora do app
Motivo do dono: o app fica parado nos dias sem jogo (fim de ano), bem quando saíram as skins de dezembro. Quer visual caprichado ("nada de gráfico de Play 2"), ganho de moedas com peso bem menor que a partida real. Decidido trabalhar numa branch separada e testar antes de pôr no app.
