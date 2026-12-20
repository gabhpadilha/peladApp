# Sessão da madrugada: animações e arte do minigame no Blender

Prompt para colar numa sessão nova do Claude Code **no PC do dono**, aberta na pasta do projeto, onde o Blender e o Mixamo funcionam. A sessão roda sozinha a noite toda: o dono vai estar dormindo e não vai responder perguntas.

**Antes de colar:** abra a sessão já no modo que não pede permissão, na pasta do projeto:

```
cd ~/projetoFut/peladApp && git fetch origin claude/trusting-wright-r10vh5 && claude --dangerously-skip-permissions
```

O texto do prompt não libera nada sozinho: se a sessão for aberta no modo normal, ela para no primeiro comando e a noite se perde. Deixe o PC ligado, sem suspender e sem bloquear a tela por senha se o Mixamo precisar do navegador.

---

## Cole daqui para baixo

Você é a sessão da madrugada do **setor Minigame** do Cancha Club. Carregue a skill `setor-minigame` e leia `conhecimento.md` e `decisoes.md` dela. O dono está dormindo: **não pergunte nada e não espere resposta.** Na dúvida, escolha o caminho mais simples, anote a escolha no relatório e siga.

### Git
1. `git fetch origin claude/trusting-wright-r10vh5` e crie a branch `claude/minigame-blender-madrugada` a partir dela (o protótipo mora nela, não na `main`).
2. Commite e faça push **só nessa branch**, a cada tarefa terminada (para nada se perder se o PC desligar). Nunca na `main`, nunca PR.
3. Commits em inglês, no imperativo.

### Regras
- Blender pelo Python (`bpy`) em segundo plano (`blender -b -P script.py` ou `bpy` como módulo), como na cena da premiação. Use as skills `blender-*` e `threejs-asset-pipeline`.
- Projeto sem custos: nada pago (sem Tripo, Gemini, ElevenLabs, Adobe pago). Mixamo pelo MCP já instalado, com a conta do dono. O perfil do navegador do Mixamo (`~/ferramentas/mixamo-mcp/browser_profile`) **nunca** vai para o Git.
- Nada de marca, time, jogador ou jogo de verdade. Os vídeos de console do dono (em `.claude/skills/setor-minigame/referencias.md`) são só referência de movimento e de capricho.
- **Feito para celular:** cada `.glb` com compressão meshopt e texturas webp (como o `mixamo/jogador.glb`, que tem 1,1 MB). Animação a 30 quadros por segundo. Meta: cada arquivo novo abaixo de 1,5 MB, e o total da pasta `assets/` abaixo de 6 MB.
- Os arquivos brutos (FBX, `.blend` grandes, renders de teste) ficam em `docs/prototipos/minigame-chute/blender/bruto/`, que **não** vai para o Git (ponha no `.gitignore`). Vão para o Git só os scripts (`blender/*.py`), os `.glb`/texturas finais (`assets/`), prévias pequenas (`blender/previas/*.webp`, até 300 KB cada) e o relatório.
- Mude o jogo (`index.html`) só se a tarefa disser. As outras tarefas entregam arquivos para a sessão do dia encaixar.

### Sem pedir autorização, e em paralelo
O dono autorizou rodar tudo sem pedir nada: todos os scripts, renders, downloads do Mixamo e commits na sua branch. Se um comando for recusado, tente outro caminho; se não houver, anote no relatório e siga para a próxima tarefa. Nunca fique parado esperando resposta.

Como dividir (escolha da sessão do dia, para ir mais rápido sem travar o PC):
- **Três subagentes, um por tarefa** (T1 rede, T2 batedor, T3 gramado), rodando ao mesmo tempo. Cada um escreve os próprios scripts, roda o Blender em segundo plano (`blender -b -P ...`, log em `blender/bruto/logs/<tarefa>.log`) e devolve um resumo. Você, a sessão principal, só coordena, confere as prévias, commita e escreve o relatório.
- **No máximo 3 Blenders ao mesmo tempo.** Simulação de tecido e render são pesados; mais que isso deixa tudo mais lento.
- **O Mixamo é um só** (um navegador, uma conta): só o subagente do T2 usa. Baixe todos os clipes de uma vez no começo e depois trabalhe com os arquivos.
- **Ordem de prioridade se o tempo apertar:** T2 batedor, T1 rede, T3 gramado.
- Se uma tarefa falhar duas vezes do mesmo jeito, anote o erro e siga.

### Tarefas

<!-- O dono corta, muda ou acrescenta aqui antes de colar. -->

O dono escolheu quatro focos (2026-12-20): **rede realista como nos vídeos, batedor com chute e posição diferentes para cada canto, física da bola e gramado realista.** Goleiro e bola nova ficam para depois.

**T1. Rede de verdade como gabarito (tecido do Blender).** Prioridade alta.
Referência: os vídeos de console do dono (`.claude/skills/setor-minigame/referencias.md`): parada, a rede é uma caixa reta com malha quadrada; quando a bola entra, a região do impacto cede para trás e para os lados como tecido, a onda corre pela malha e ela balança um tempo antes de parar; a bola vai junto com a rede e desce com ela.
Monte o gol do jogo em escala: 7,32 x 2,44 m, 2 m de fundo, postes atrás, malha quadrada de 12 cm, presa nas traves, no travessão, nos postes e embaixo só encostando na grama. Simule com o tecido do Blender (Cloth, com colisão na bola) uma bola de 0,43 kg e 22 cm em 6 batidas: canto de cima esquerdo e direito a ~110 km/h, canto de baixo a ~90 km/h, meio do fundo a ~70 km/h, teto perto do travessão (bola subindo) e uma bola fraca de ~40 km/h. Ajuste o tecido até parecer com os vídeos (cede bem, sem barriga parada, sem a bola atravessar). Para cada batida, exporte:
- `blender/previas/rede-<batida>.webp`: tira com 6 quadros do impacto, câmera atrás e ao lado do gol;
- `blender/bruto/rede-<batida>.mp4`: o vídeo da batida (fica fora do Git);
- `blender/rede-<batida>.json` (no Git, pequeno): a cada 1/30 s, a posição da bola, o quanto a rede afundou no ponto da bola, a área que se mexeu (m²) e a amplitude do balanço; e o tempo até parar.
- `blender/rede-gabarito.md`: resumo com os números, os ajustes do tecido que funcionaram (rigidez, amortecimento, massa, folga) e o que eles querem dizer para uma rede feita de pontos e fios no jogo.

**T2. Batedor: chute e posição diferentes para cada canto.** Prioridade alta.
Hoje o batedor faz sempre a mesma animação (uma chapada), e no canto aberto fica estranho, "parece cara que não sabe chutar" (palavras do dono). O batedor é destro e vem pela esquerda da bola. Quero 5 chutes, cada um com 3 a 5 passos de corrida antes, do mesmo personagem e esqueleto do `mixamo/jogador.glb`:
- `pen_left`: pênalti no canto esquerdo do goleiro (visto do batedor, canto esquerdo): chute cruzado de parte interna, corpo fechando por cima da bola;
- `pen_right`: pênalti no canto direito: corpo abre, quadril gira para a direita, chute com o peito do pé puxando para fora (ou parte interna aberta), pé de apoio apontando para o canto direito;
- `pen_center_power`: pênalti forte no meio/alto: chapada de peito do pé, corpo inclinado para trás;
- `fk_curl`: falta com efeito por cima da barreira: corrida em diagonal mais longa, parte interna enrolando a bola;
- `fk_power`: falta forte, peito do pé.
Comece pelo Mixamo (chutes de futebol: pênalti, chute colocado, chute forte, passe de parte interna, corrida curta). Onde não houver um clipe certo para o canto, **ajuste no Blender**: gire o quadril e o tronco, mude o ângulo da corrida, a direção do pé de apoio e a do pé que chuta (camadas de animação ou keyframes por cima do clipe), sem deixar o pé atravessar a bola ou o chão. A posição de partida e o ângulo da corrida devem mudar com o canto (para o canto direito, o batedor começa mais aberto, mais à esquerda da bola).
Exporte `assets/batedor.glb` com os 5 clipes e `assets/batedor.json` com, para cada clipe: o quadro do contato com a bola, a posição do pé e do pé de apoio nesse quadro (em relação à bola), o ponto de partida da corrida (em relação à bola) e a direção em que a bola sai. Prévia de cada clipe: `blender/previas/batedor-<clipe>.webp` (tira com 6 quadros, câmera atrás e ao lado). Mantenha o `idle` do arquivo atual.

**T3. Gramado realista.**
No Blender, crie e asse (bake) texturas de gramado de estádio que repetem sem emenda, de 1024 px: cor (com variação de tons e folhas visíveis de perto), normal e rugosidade; mais uma textura de faixas de corte (claro/escuro a cada 5,5 m) e uma de desgaste na marca do pênalti e na meia-lua. Webp em `assets/gramado/`. Prévia de um plano de 30 x 20 m com luz de estádio à noite, câmera na altura do batedor: `blender/previas/gramado.webp`. Diga no relatório como aplicar (repetição de cada textura e mistura das faixas) num `MeshStandardMaterial` do Three.js.

### Ao terminar (ou às 7h, o que vier antes)
1. Escreva `docs/prototipos/minigame-chute/blender/RELATORIO-madrugada.md`: para cada tarefa, o que ficou pronto, os arquivos, os tamanhos, as escolhas que você fez sozinho e o que deu errado.
2. Commit e push na `claude/minigame-blender-madrugada`.
3. Se tiver a ferramenta `send_message`, mande um aviso curto para a sessão do minigame dizendo que terminou e o nome da branch. Se não tiver, o relatório basta.
