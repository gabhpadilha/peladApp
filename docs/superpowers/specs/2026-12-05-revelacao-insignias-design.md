# Revelação dos vencedores com as insígnias como protagonistas

Data: 2026-12-05. Setores: Rodada (`setor-rodada`, a revelação) e Estúdio de cartas (`setor-cartas`, os vídeos do Blender e as insígnias).

## Por que

Os prêmios individuais viraram **insígnias** (versão 3.57.0): o jogador ganha a insígnia, guarda na Coleção e coloca até 3 num arco em cima da carta. A revelação dos vencedores (`/rodadas/[matchId]/vencedores`) ainda foi desenhada para dar destaque à **carta**, e não à insígnia. Nas palavras do dono do app: "ela tá muito desenhada pra dar destaque pra carta e não pra insígnia", "falta conversar com a insígnia".

Ela também ficou **longa**: hoje cada prêmio tem a sua tela, um por um ("tem que revelar um por um, ficou meio estranho"). O dono quer "um fluxo mais simples e mais rápido".

## O que o dono do app decidiu

### Fica como está
- **A cortina de abertura** (`cortina-alfa.mp4`, `reveal-curtain.tsx`): "a mais difícil que a gente fez, tá boa".
- **A Bola Murcha** (`bola-murcha.py`, `reveal-zoeira.tsx`): "tá boa a do Bola Murcha".
- **O ranking da rodada, a "Sua rodada" (XP e CanchaCoins) e a lista final (quadro de honra)**: "pode deixar igual do jeito que tá".
- **O visual do pedestal** do story de compartilhar (`lib/story-canvas.ts`): "eu gostei dessa visualização que ficou".

### Muda na lista final
Na lista final, com a insígnia ao lado de quem ganhou, o **nome do atleta passa a pesar mais que o nome do prêmio**: o nome grande, em `font-display`, e o prêmio pequeno e apagado embaixo. A prévia aprovada dos destaques (abaixo) já segue essa hierarquia.

### A ordem nova
1. Cortina.
2. **Destaques**, todos juntos numa tela só (Atacante, Criativo, Defensor, Goleiro, Gol, Goleador; os que saírem na rodada).
3. **Time do Mês**, quando tiver (última quinta do mês).
4. **Bola Murcha**.
5. **Melhor Jogador** da rodada.
6. **Campeão do Mês**, quando tiver: a revelação especial, fechando. "O especial tem que ficar por último, é a maior revelação."
7. Ranking da rodada, "Sua rodada" e lista final, como hoje.

### A ideia das animações: a luz revela a insígnia
O dono gosta do **arco de luz acendendo e aparecendo quem ganhou**. A regra para todas as animações novas: **a luz revela primeiro a insígnia, depois o nome do jogador**, e a cena termina numa pose parada. Proposta aceita pelo dono ("pra mim tá bom, fica bem ok").

**Melhor Jogador (uns 5 segundos):**
1. Palco escuro, pedestal apagado.
2. Um feixe de luz desce do alto; partículas se juntam num ponto acima do pedestal.
3. Clarão: a **insígnia aparece grande, sozinha, no meio da luz**, e o halo começa a girar.
4. O arco de luz do pedestal acende e o **nome do jogador** entra grande.
5. Pose final: a insígnia sobe para o lugar dela e a **carta do jogador surge no pedestal**, embaixo. Esse quadro final é **o mesmo layout do story** (insígnia em cima, carta com a base no centro do círculo de luz, sombra e reflexo), para quem ganhou já ver ali o que vai postar.

**Campeão do Mês:** uma variação da do Melhor Jogador, "com mais efeitos": luz dourada, dois anéis acendendo, faíscas subindo, um pouco mais longa. Mesma sequência e mesma pose final.

**Destaques: opção B, pedestais** (escolhida pelo dono entre três prévias; prévia em `app/auth/previa/destaques`, apagada antes do commit). Uma tela só com **6 pedestais pequenos em 2 fileiras de 3**, versões em miniatura do pedestal do Melhor Jogador. Os anéis de luz **acendem um a um, rápido**, e de cada um sobe a insígnia; embaixo, o **nome do jogador grande** e o prêmio pequeno. Sem a carta nesta tela.

**Time do Mês:** os **5 pedestais pequenos dispostos como um quadro tático** de futsal, numa quadrinha vista de cima em perspectiva: goleiro atrás, e na frente dele 1-2-1 (fixo, duas alas, pivô), como o Time do Mês já aparece hoje em campo. Decisão do dono: "na disposição de um quadro tático, num posicionamento tático assim, num quadrinho". Cada jogador fica no pedestal da posição dele. As luzes acendem uma a uma (do goleiro ao pivô) e, no fim, todas juntas. A insígnia sobe de cada pedestal, com o nome grande embaixo. Sem a carta nesta tela.

## Como é feito

Segue o padrão da noite de premiação desde 2026-11-11 (`scripts/blender/README.md`, `setor-cartas/conhecimento.md`):
- **No Blender, só o palco:** cenário, pedestais, luzes, partículas e câmera, num vídeo pré-renderizado, igual para todos (Cycles em CPU, `bpy` como módulo). O script exporta as posições na tela (`slots.json`, por `world_to_camera_view`) onde o app encaixa o que é de cada um.
- **No app, ao vivo e por cima do vídeo:** a insígnia (o componente `Badge` com halo e flutuantes, como no `BadgeTile`), o nome e a carta, cada um no seu momento. Assim, **uma animação serve para todas as coleções** de insígnia (Destino com Natal, Toró, Halloween e as próximas) e para qualquer jogador, sem renderizar um vídeo por caso.
- O vídeo para no último quadro, quase parado. Com movimento reduzido, a capa parada e tudo aparece sem animação, como hoje.
- Vídeos em `public/revelacao/`, com capa (`-poster.jpg`), `.mp4` e `.webm`. Fundo transparente só se precisar (o `alpha-video.tsx` já faz isso e toca no iPhone).

Peças novas no Blender:
1. `melhor-jogador` refeito com a sequência acima (pode partir de `revelacao-melhor-jogador.py`/`spot2.py`; a pose final precisa bater com o pedestal do story, que usa `melhor-jogador-poster.jpg` com o centro do círculo a 73,4% da altura).
2. `campeao-do-mes`: variação dourada e mais cheia da anterior.
3. `destaques`: 6 pedestais pequenos, anéis acendendo em sequência, um slot por pedestal.
4. `time-do-mes`: 5 pedestais numa quadrinha em formação tática (goleiro + 1-2-1), mesma linguagem dos destaques.

## Fora do escopo (não fazer)
- Mudar a cortina, a Bola Murcha, o ranking, a "Sua rodada" e a lista final (fora o peso do nome).
- 3D em tempo real no celular.
- Gestão de pelada além do necessário (regra do produto).
- Qualquer serviço pago: Blender e renders em CPU, como hoje.

## Seria um fracasso se
- A carta voltar a ser a protagonista e a insígnia virar enfeite.
- A noite ficar tão longa quanto hoje (um passo por prêmio).
- A pose final do Melhor Jogador não bater com o story que a pessoa compartilha.
- Uma coleção de insígnias nova exigir renderizar vídeo de novo.

## Fica para quem constrói
- Tempos exatos de cada animação, contanto que o fluxo todo fique bem mais curto que hoje.
- Detalhes de luz, materiais e partículas, dentro da direção acima.
- Como os destaques se arrumam quando saem menos de 6 (centralizados, sem buraco).
- O texto dos botões entre os passos (hoje eles anunciam o que vem: "E o Melhor Jogador…").

## Decisões de quem escreveu (Claude), para o dono conferir
- **O story não muda com o vídeo novo.** A capa atual do pedestal vira um arquivo só do story (ex.: `public/revelacao/story-pedestal.jpg`), e o `story-canvas.ts` passa a usá-la; o `RING_Y` de 73,4% continua valendo. A pose final do Melhor Jogador novo fica o mais perto possível dela, sem precisar ser idêntica.
- **O story do Campeão do Mês usa o mesmo pedestal do story** dos outros prêmios. Só a animação do Campeão é dourada e mais cheia.
- **A cena "estrela cravada"** (`reveal-star.tsx`, aprovada mais cedo em 2026-12-05) é substituída pela sequência da luz. As decisões dela no `decisoes.md` dos setores Rodada e Estúdio de cartas são marcadas como superadas por este design.
- **Mais de 6 destaques** (empate, ou rodadas antigas com prêmios que saíram, como Foguete e Garçom): uma segunda tela de pedestais logo em seguida, com o mesmo vídeo. Menos de 6: os pedestais vazios ficam apagados, e os acesos ficam centrados.
- **Rodadas antigas com Time da Semana:** o passo atual do Time da Semana continua tocando, como hoje, logo depois dos destaques. Não há vídeo novo para ele (o prêmio não sai mais).
- **O Campeão do Mês também aparece no Time do Mês** (ele é o 1º do ranking): nas duas cenas, como hoje.

## Atualização de 2026-12-06: um salão só, sem emendas

O dono do app pediu que a noite inteira seja **fluida e homogênea**: "minha preocupação é ficar algo que pareça uma montagem mal feita de quadros", "não ficar uma revelação de um jeito e a outra de outro, um Frankenstein", "tudo na mesma temática, na sequência que eu te passei". E liberou a placa de vídeo do computador dele para os renders.

**O que muda neste design:**
- **Uma cena só no Blender: o salão de premiação.** Ficam no mesmo espaço a entrada com a cortina, os 6 pedestais pequenos dos destaques, a quadrinha tática do Time do Mês, o canto frio da Bola Murcha e o pedestal grande do centro. Mesmos materiais (mármore escuro, aro de bronze), mesma gramática de luz (feixe que desce, anel que acende, a insígnia antes do nome), mesmas partículas. Só muda a temperatura da luz: fria na Bola Murcha, dourada no Campeão do Mês (o salão inteiro dourando).
- **A câmera anda pelo salão na ordem da noite, sem corte:** cortina, destaques, Time do Mês, Bola Murcha, Melhor Jogador, Campeão do Mês. Cada parada termina numa pose quase parada (o app espera o toque) e o trecho seguinte começa exatamente desse quadro, então a noite parece um vídeo só.
- **Trechos de ligação** para as paradas que nem toda rodada tem (Time do Mês e Campeão saem uma vez por mês): por exemplo, destaques direto para a Bola Murcha, com o mesmo movimento contínuo.
- **A cortina e a Bola Murcha são refeitas dentro do salão** (decisão do dono, 2026-12-06), substituindo "fica como está": a cortina vira a entrada do próprio salão (reaproveitando a simulação de tecido de `cortina.py`) e a Bola Murcha acontece no canto frio (reaproveitando a bola de `bola-murcha.py`).
- **Continua igual:** a insígnia, o nome e a carta entram ao vivo por cima do vídeo (`slots.json` por trecho), o story de compartilhar, o ranking, a "Sua rodada" e a lista final (com o nome pesando mais).
- **Render na placa de vídeo do dono** (`device=gpu`, Cycles em OptiX/CUDA), com o computador dele conectado à sessão; resolução e amostras maiores que as dos vídeos atuais.

## Processo
Prévia visual de cada cena (quadros do Blender e montagem no tamanho do celular) para o dono aprovar antes de integrar, como manda o `CLAUDE.md`. Decisões novas no `decisoes.md` do setor Rodada e do Estúdio de cartas.
