# Minigame de chute · ideias do dono do app

Anotadas durante a conversa de 2026-12-19, na ordem em que vieram. Nada aqui está decidido nem dentro do app: é a lista para polir o protótipo.

## Por quê
- O app fica parado nos dias sem jogo, como no fim de ano, bem quando saíram as skins de dezembro. O minigame dá um motivo para entrar durante a semana.
- Quem joga bem ganha CanchaCoins, com **peso bem menor que a partida real**.
- Visual caprichado, com cara de jogo de console ("Winning Eleven / PS6"), nada de "gráfico de Play 2". Roda no navegador do celular.

## Já está no protótipo (`index.html`)
- Pênalti e falta, controle por deslizar o dedo (direção, força e curva).
- Física da bola: gravidade, resistência do ar, curva por efeito, bola chapada que balança, quique, trave e travessão.
- Goleiro que adivinha o canto ou lê o chute, com reação, alcance e três níveis (55, 75 e 92).
- Rede de tecido que estufa e segura a bola, câmera lenta e ângulo de replay no gol.
- **Medidas do futebol de campo** (pedido do dono: "o Cancha não é só futsal, é para todas as modalidades, e o campo é o mais popular"): gol de 7,32 × 2,44 m, pênalti a 11 m, barreira de 4 jogadores a 9,15 m, faltas de 18 a 24 m.

## Feito na 2ª versão (2026-12-19)
- **Cobrança em três passos no pênalti e na falta:** mirar no gol (arrastar ou tocar) e escolher onde bater na bola, com a flecha mostrando o caminho; depois a barra de força; depois a barra de perfeito, menor e mais rápida quanto mais força.
- **Goleiro escolhe um canto no pênalti** (o nível muda a chance de acertar o canto) e **pula na hora certa**: antes ele caía no chute, e a bola lenta passava por cima dele (bug achado pelo dono no goleiro 92).
- **Goleiro e barreira com articulações:** base quicando, passinhos, impulso, mergulho esticado, queda e encaixe. Ainda são formas simples; a cara de gente de verdade continua no item 1 abaixo.
- Na falta, a curva engana o goleiro (ele lê só parte do efeito).

## Feito na 3ª versão (2026-12-19)
- O dono achou a mira no gol fácil demais ("eu escolho onde no gol que eu quero bater, e não era essa a ideia"). Voltou o **gesto na tela** para a direção, a altura e a curva, sem mira desenhada; a **barra de força** e a **barra de perfeito** continuam. O seletor de "onde bater na bola" saiu: a curva agora vem da forma do gesto.
- A organização do trabalho foi para o novo `setor-minigame` (`.claude/skills/setor-minigame/`).

## Feito na 4ª versão (2026-12-19)
- Ambientação como os prints de console que o dono mandou: estádio cheio, placas, fotógrafos, câmera de transmissão, funciona em pé e deitado.
- Batedor que corre e chuta a bola.

## A fazer
- Física da bola e da rede mais realistas (dono, 2026-12-19: "tá muito genérico"): bola com arrasto que cai na velocidade alta, curva pela medida de giro, bola chapada a 1–3 Hz e quique com atrito na grama; rede com malha mais fina, fios que esticam pouco e balançam, e a bola afundando nela. Plano mostrado ao dono, esperando o ok.
1. **Goleiro e barreira com cara de gente.** Já têm articulações e movimento, mas o corpo ainda é feito de formas simples. Trocar por personagens realistas, com corpo, uniforme e animações de verdade (mergulho, espalmar, encaixar, pulo da barreira). Caminho: modelo 3D com esqueleto (feito no Blender, ou de base pronta com licença livre) e animações exportadas em `.glb`.
2. ~~**Falta: escolher onde chutar na bola.**~~ (feito) O jogador toca numa bola grande na tela para escolher o ponto do contato: de lado faz curva, embaixo levanta, em cima faz a bola cair (folha seca), no meio sai chapada. Enquanto ajusta, aparece uma **flecha até o gol**, como uma mira.
3. ~~**Barra de força e barra de "perfeito".**~~ (feito) Na hora de bater, uma barra com uma faixa de acerto. Acertou a faixa, o chute sai como planejado; errou, sai mais fraco ou desviado. É o que dá dificuldade e habilidade ao chute.
4. ~~**A cobrança em três passos**~~ (feito; como o dono quer): primeiro **onde bater na bola**, depois **a força**, depois **o perfeito**. Quanto **mais força**, **menor e mais rápida** fica a faixa do perfeito, ou seja, o chute forte é mais difícil de acertar. Isso troca o deslizar do dedo atual (pelo menos na falta; decidir se o pênalti também usa).

- Corpo realista e movimento de verdade para o batedor e o goleiro: personagem do Mixamo com as animações de pênalti e de defesa do goleiro (dono acha o goleiro atual "um bonecão de plástico").
- Ajuste de dificuldade do pênalti (teste de 19/12: 65 a 77% de gol em todos os níveis; o nível do goleiro pesa pouco).

## Para decidir depois
- Quanto vale em CanchaCoins e qual o limite por dia (para a economia não quebrar).
- Contra quem se chuta: o goleiro pode ser a carta de um colega, com a skin dele, e os atributos de goleiro (REF, ELA e POS) podem definir a dificuldade.
- O servidor precisa conferir o resultado (não dá para confiar no placar que vem do celular).
