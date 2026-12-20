# Sessão da madrugada: animações e arte do minigame no Blender

Prompt para colar numa sessão nova do Claude Code **no PC do dono**, aberta na pasta do projeto, onde o Blender e o Mixamo funcionam. A sessão roda sozinha a noite toda: o dono vai estar dormindo e não vai responder perguntas.

**Antes de colar:** abra a sessão num modo que não pare para pedir permissão de cada comando (ex.: `claude --permission-mode acceptEdits` mais as permissões de Bash do Blender e do Python liberadas, ou o modo automático), senão ela trava na primeira pergunta e nada fica pronto. Deixe o PC ligado, sem suspender.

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

### Em paralelo
As tarefas são independentes. Rode as pesadas como processos separados do Blender em segundo plano (um por tarefa, no máximo 3 ao mesmo tempo para não travar o PC), com log em `blender/bruto/logs/<tarefa>.log`. Enquanto renderizam, adiante as outras. Se uma tarefa falhar duas vezes do mesmo jeito, anote o erro no relatório e passe para a próxima.

### Tarefas

<!-- O dono corta, muda ou acrescenta aqui antes de colar. -->

**T1. Rede de verdade como gabarito (tecido do Blender).**
Monte o gol do jogo em escala: 7,32 x 2,44 m, 2 m de fundo, postes atrás, malha quadrada de 12 cm, presa nas traves, no travessão, nos postes e embaixo só encostando na grama. Simule com o tecido do Blender (Cloth) uma bola de 0,43 kg e 22 cm batendo a ~100 km/h em 4 pontos: canto de cima, canto de baixo, meio do fundo e teto perto do travessão. Grave para cada um a deformação ao longo de 2 s e exporte:
- `blender/previas/rede-<ponto>.webp`: tira com 6 quadros do impacto, câmera atrás e ao lado do gol;
- `blender/bruto/rede-<ponto>.json`: a cada 1/30 s, o quanto a rede afundou no ponto da bola, a área que se mexeu (m²) e quanto tempo ela levou para parar;
- `blender/rede-gabarito.md`: um resumo com esses números (a sessão do dia usa para ajustar a rede do jogo).

**T2. Batedor: corrida e chute de pênalti e de falta.**
Pelo Mixamo, busque chutes de futebol (pênalti, chute forte, chute colocado de lado do pé, corrida curta antes do chute). Escolha 3: pênalti forte, pênalti colocado e falta com efeito. No Blender, junte cada um com 3 a 5 passos de corrida antes (do mesmo personagem do `mixamo/jogador.glb`), marque o quadro em que o pé encosta na bola e exporte `assets/batedor.glb` com os 3 clipes (`kick_power`, `kick_placed`, `kick_curl`) e um `assets/batedor.json` com, para cada clipe, o quadro do contato e a posição do pé nele. Prévia: `blender/previas/batedor-<clipe>.webp`.

**T3. Goleiro: mais mergulhos.**
Pelo Mixamo, pegue 4 a 6 movimentos de goleiro que faltam: mergulho alto esticado para cada lado, mergulho rasteiro, defesa em pé no meio, espalmada por cima. Mesmo personagem, mesmo esqueleto do `mixamo/jogador.glb`. Exporte `assets/goleiro-extra.glb` e, em `assets/goleiro-extra.json`, para cada clipe: lado, altura e distância que a mão alcança e o quadro em que alcança.

**T4. Gramado bonito.**
No Blender, crie e asse (bake) texturas de gramado que repetem sem emenda, de 1024 px: cor (com variação de tons), normal e rugosidade, mais uma textura de faixas de corte (claro/escuro a cada 5,5 m) e uma de desgaste na marca do pênalti e na meia-lua. Webp em `assets/gramado/`. Prévia de um plano de 30 x 20 m com luz de estádio à noite, câmera na altura do batedor: `blender/previas/gramado.webp`.

**T5. Bola do Cancha Club.**
Modelo da bola (32 gomos ou desenho moderno de painéis colados) com as cores da marca (veja o guia de marca no `setor-marketing`), material de couro sintético com brilho leve e costura em relevo pela textura normal. Até 2 mil triângulos e textura de 1024 px. `assets/bola.glb` e prévia `blender/previas/bola.webp`.

### Ao terminar (ou às 7h, o que vier antes)
1. Escreva `docs/prototipos/minigame-chute/blender/RELATORIO-madrugada.md`: para cada tarefa, o que ficou pronto, os arquivos, os tamanhos, as escolhas que você fez sozinho e o que deu errado.
2. Commit e push na `claude/minigame-blender-madrugada`.
3. Se tiver a ferramenta `send_message`, mande um aviso curto para a sessão do minigame dizendo que terminou e o nome da branch. Se não tiver, o relatório basta.
