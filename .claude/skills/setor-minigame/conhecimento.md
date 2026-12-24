# Conhecimento · Minigame

Estado do minigame em 2026-12-19. Corrija aqui quando uma decisão mudar algo.

## O que é
Um jogo 3D de pênalti e falta no navegador do celular (Three.js r170, uma página só, sem build), para dar motivo de abrir o app nos dias sem jogo, como no fim de ano. Protótipo em `docs/prototipos/minigame-chute/index.html`, com prévia num link do Claude (artifact "Protótipo de chute"). **No app desde 2026-12-21** (branch `claude/trusting-wright-r10vh5`, esperando a Direção): o jogo do app mora em `public/arcade/jogo/` (é esta a versão que vale daqui para frente; mudanças de jogo vão lá, e o protótipo em `docs/` fica de referência), página `/arcade` e `/arcade/jogar`, banco em `supabase/migrations/20261221120000_cancha_arcade.sql`.
- **Formato combinado (dono, 2026-12-20; corrigido em 2026-12-21):** duas runs separadas, **Run de Pênalti e Run de Falta**, cada uma com **3 vidas** (gol soma pontos, erro tira uma vida, a dificuldade sobe a cada gol), **1 run de cada por dia** (eram 3 até 2026-12-24) valendo prêmio e treino livre sem prêmio depois; **recorde por pontuação** e ranking semanal da pelada ("Rei do Pênalti" e "Rei da Falta"). O antigo "5 pênaltis e 5 faltas por dia" foi substituído. Foco do polimento: a cobrança em si (mecânica, animação do batedor, rede, física da bola, gramado). Nada de replay, câmera lenta ou cena especial depois do gol.

## Medidas (futebol de campo)
Gol de 7,32 × 2,44 m com fundo de 1,6 m, trave de 12 cm, bola de 11 cm de raio e 430 g. Pênalti a 11 m. Falta de 18 a 24 m, barreira de 4 jogadores a 9,15 m cobrindo o canto mais perto.

## Física
- Bola: gravidade, resistência do ar, efeito Magnus (curva), bola chapada que balança no ar, quique no chão, colisão com trave, travessão, barreira e corpo do goleiro. Passo fixo de 1/360 s.
- Rede (desde 2026-12-20, `rede.js`): tecido XPBD de fios só de tração, **com 6% de folga e fio macio (k 750)** (desde 2026-12-21: rede solta, bolso fundo, balança pouco), bola no mesmo cálculo, colisão com os triângulos do tecido e uma "cúpula" de 2,2× o raio da bola; volta da bola limitada a 15% da entrada. Ajustes ao vivo em `?debug=1`. Detalhes em `decisoes.md`.
- O chute é resolvido por mira: o jogo calcula a direção para a bola passar no ponto que o gesto apontou, já contando gravidade, ar e efeito; o erro vem da barra de perfeito.

## Controles (3ª versão, desde 2026-12-19)
1. **Gesto:** o jogador desliza o dedo para cima. O ponto onde o dedo termina, contado a partir da bola na tela, vira o alvo no plano do gol (direção e altura). A forma do caminho dá a curva (barriga para a direita: a bola sai para a direita e curva para a esquerda). Não há mira nem flecha antes do chute: a precisão do dedo é a dificuldade. Depois do gesto, um anel mostra onde ficou, sem poder corrigir.
2. **Barra de força:** sobe e desce; o toque escolhe a força (50 a 126 km/h). O gesto não controla a força.
3. **Barra de perfeito:** a faixa verde fica menor e o cursor mais rápido quanto mais força: na falta, de 26% a 8% da barra; no pênalti (desde 2026-12-21), de 16% a 7% e com o cursor mais rápido. Fora da faixa, o chute desvia (cedo: esquerda; tarde: direita e para cima) e perde até 12% da força.
- Gesto reto, no meio, com força acima de 70%: bola chapada, que balança no ar.

## Estádio, câmera e batedor (desde 2026-12-19)
- **À noite desde 2026-12-20:** torcida escura e desfocada, neblina, placas de LED escuras com letra acesa (piscam lima no gol), brilho (bloom) com qualidade que se ajusta sozinha. Goleiro sem rosto, de uniforme pelo nível (55 grafite e branco, 75 preto e lima, 92 preto e dourado); barreira de manequins escuros. **Sem batedor** desde 2026-12-21 (a bola sai na hora). Bola "Cancha" de 6 gomos, 25 cm (14% maior que a oficial, voo com o tamanho oficial).
- Estádio procedural, sem arquivos: dois anéis de torcida (textura desenhada no canvas, com gente sentada e em pé, escadas e bandeiras), faixa de LED entre os anéis, cobertura com refletores, muro com faixas, placas de LED atrás do gol (a 5 m, a bola bate nelas), fotógrafos e seguranças. A torcida pula no gol.
- Câmera de transmissão: atrás da bola, batedor à esquerda, bola no terço de baixo. **Na falta (desde 2026-12-20):** atrás e um pouco à direita do batedor, com zoom que enquadra a bola embaixo e o gol inteiro em cima. **No gol** a mesma câmera segue a bola até a rede (sem replay nem câmera lenta, desde 2026-12-20). Em pé: 7,4 m atrás e 2,7 m de altura; deitado: 9 m atrás, mais fechada, e mostra mais o estádio.
- Batedor (destro, vem pela esquerda da bola): corre 0,62 s depois do toque no perfeito e a bola só sai quando o pé encosta nela. O corpo ainda é o boneco de cápsulas; o realista virá de um modelo com esqueleto (Mixamo).
- Com a câmera mais longe, o mesmo gesto vai mais longe no gol: o dedo ficou mais sensível.

## Goleiro
- Corpo articulado (quadril, tronco, ombros, cotovelos, joelhos, tornozelos), feito de formas simples. Poses: base, preparação, mergulho, deitado, bloqueio, pulo, encaixe.
- Pula na hora certa: calcula quando a bola chega e começa o mergulho para chegar junto (antes, caía cedo e a bola lenta passava por cima).
- Pênalti: escolhe um canto na hora do chute. Bola lenta (mais de 0,85 s até ele): reage à bola de verdade.
- Falta: reage depois do tempo de reação e lê só parte da curva da bola.
- Níveis 55, 75 e 92: chance de acertar o canto, tempo de reação, velocidade do mergulho, altura do pulo e até que velocidade encaixa.
- **No app (desde 2026-12-20, 3.63.0) quem decide é o banco, por tempo** (`arcade_save_chance`): o goleiro defende se reage e mergulha até onde a bola cruza antes de ela chegar (tempo de voo da física do servidor). Reação no pênalti 0,13 → 0,08 s (1º → 8º gol); na falta 0,25 → 0,19 s, + 0,08 s pelo lado da barreira e + 0,025 s por metro além de 20 m. Chute mal batido é lido antes (bom −0,10, normal −0,14, ruim −0,22 s). Mergulho a 4,6 m/s depois de 0,9 m de alcance; bola a até 0,45 m do corpo bate nele. Na falta ele fica a 0,5 m do meio, no lado aberto. Sorte só numa faixa de ±0,03 s. Errar a barra desvia a bola 2,5× mais que antes (na falta, 0,55× disso). As poses acima são só animação.

## Números de equilíbrio medidos (2ª versão, mira no gol)
Pênalti com perfeito: cerca de 75% de gols em qualquer nível. Bola fraca no canto contra o 92: metade defendida. Falta com perfeito: cerca de 40% de gols, 50% na barreira (mira aleatória). O dono achou fácil demais, porque escolher o ponto do gol tira a dificuldade (veja `decisoes.md`).

## Som (desde 2026-12-21)
- Todo sintetizado em `public/arcade/jogo/som.js` (Web Audio, sem arquivos): torcida de fundo, reações (gol, quase, defesa, fora, barreira), apito antes de cada cobrança e apito final, chute, trave (tubo oco com eco longo: `ring` 2,4 s, `eco` 0,9), luva, barreira, placas e rede, com reverb de estádio e compressor. O botão de som do HUD lembra a escolha (`arcade-som`). O áudio liga no primeiro toque (exigência do celular) e pausa com o app em segundo plano.

## Nomes na tela (desde 2026-12-21)
- Cada tentativa é uma **série** (de pênaltis ou de faltas), nunca "run", e com **3 chances**, nunca "vidas". O fim é o **Apito final**. Sem moedas, é **treino**. O melhor de cada um na semana é o **Rei do Pênalti** e o **Rei da Falta**.
- No código e no banco, os nomes continuam `run` e `lives`.
