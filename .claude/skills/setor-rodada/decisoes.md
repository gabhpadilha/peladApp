# Decisões · Rodada

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-07 · Salão de premiação: duas noites, a da semana e a do fim do mês
Prévia completa do salão aprovada ("ficou muito bom"). Correção do dono: **toda semana tem Bola Murcha**; o que muda é só a premiação mensal ("Essas premiações só vão aparecer na última semana do mês"). Então são duas noites:
- **Semana normal:** cortina → destaques → Bola Murcha → Melhor Jogador (trechos `abertura`, `destaques-murcha`, `murcha-melhor`).
- **Última semana do mês:** cortina → destaques → Time do Mês → Bola Murcha → Melhor Jogador → Campeão do Mês (`abertura`, `destaques-time`, `time-murcha`, `murcha-melhor`, `melhor-campeao`).
O trecho `destaques-melhor` do `salao-premiacao.py` (rodada sem Bola Murcha) não é usado.

### 2026-12-06 · Revelação dos vencedores num salão só, sem emendas
O dono do app quer a noite de premiação "bem fluida", "tudo na mesma temática", sem "uma montagem mal feita de quadros" nem "um Frankenstein" de animações diferentes. Em vez de um vídeo por prêmio, uma cena única do Blender (o salão de premiação) com a câmera andando pela ordem da noite (cortina, destaques, Time do Mês, Bola Murcha, Melhor Jogador, Campeão do Mês), cada parada terminando numa pose parada de onde o trecho seguinte começa, e trechos de ligação para pular as paradas do mês. A cortina e a Bola Murcha também são refeitas dentro do salão. Renders na placa de vídeo do computador do dono. Detalhes na atualização de 2026-12-06 de `docs/superpowers/specs/2026-12-05-revelacao-insignias-design.md`.

### 2026-12-05 · Premiação nova: um prêmio por pedestal, a estrela cravada e o quadro de honra
Depois de duas tentativas recusadas (a insígnia por cima da carta "tampando a informação" e a insígnia grande voando até a carta, "muito remendado... a gente pegou o resto de uma coisa e juntou com uma metade de outra"), o dono definiu o norte: **a carta é o escudo do jogador e a insígnia é a estrela de um título**, como a estrela que o clube borda acima do escudo. Quadros aprovados ("é isso"), depois a tela ("ficou bom assim").
- **Saiu o palco dos 9 pedestais** (`reveal-highlights`), e também a tela do holofote (`reveal-spotlight`) e a da carta girando (`reveal-award`).
- **Cada prêmio no seu pedestal, um de cada vez** (`reveal-star.tsx`, vídeo `melhor-jogador.*`): a carta sobe; o título é anunciado em letra grande ("NOVO TÍTULO · MAIS CRIATIVO · RODADA 6"), e é dali que se lê o prêmio; o lugar da estrela aparece contornado em ouro, um traço de luz desce e a insígnia é cravada acima da carta, sem passar por cima dela. **Só a insígnia daquele prêmio** aparece (nunca as 5 ativas). Tamanho na revelação: **30% da largura da carta**, 5% de distância (36% ficou "grande demais"; o tamanho do arco, 17%, "muito pequenininho"). Botão "E o <próximo prêmio>…".
- **Melhor Jogador:** por enquanto, a mesma cena; vai ganhar uma cena nova no Blender, a única coisa a renderizar (o dono não quer gastar Blender sem um norte claro).
- **Cortina, Bola Murcha, Time da Semana, Time do Mês, classificação e Sua rodada:** sem mudança (a Bola Murcha com a insígnia parada acima da carta).
- **Final: quadro de honra** (`reveal-summary.tsx`, sem Blender): lista com a insígnia, o título, quem ganhou e o resultado; o Melhor Jogador (e o Campeão do Mês) abre maior, a zoeira fecha separada. Tocar numa insígnia abre ela grande (`BadgeDetailButton`).

### 2026-12-04 · O goleiro também concorre à Bola Murcha
Na rodada 5 da Fut de Quinta (26/11) o goleiro teve a menor nota (4,5), mas a Bola Murcha foi para o menor da linha (5,6), porque a regra de outubro só olhava a linha. O dono: "obviamente o goleiro também tem que participar". Migration `20261204130000_bola_murcha_with_goalkeeper.sql`: a Bola Murcha é a menor nota da rodada **entre todos, linha ou gol**, como o Melhor Jogador, nas rodadas jogadas depois de 26/11/2026 (as fechadas não mudam). Teste `supabase/tests/goals-flow/bola-murcha-goalkeeper.mjs` (4 verificações) e o de punição segue com 18/18.

### 2026-12-03 · Formatos de pelada: futsal, society e campo
Pedido do dono: "se eu tiver algum cliente que queira society (8 para cada lado) ou campo (11), quero ter na mão já, pronto". Aprovado ("pode mandar ver"); design em `docs/superpowers/specs/2026-12-03-formatos-de-pelada-design.md`.
- O formato é da pelada (`groups.format`, padrão `futsal`; migration `20261203120000_match_formats.sql`), escolhido no `/admin`. Tudo que depende dele mora em `lib/match-format.ts` (`MATCH_FORMAT_INFO`): futsal 5 por time no 1-2-1, society 8 no 3-3-1, campo 11 no 4-4-2, as posições de cada um e o mínimo sugerido para pacote (10, 16, 22).
- Sorteio: `draftMatch(players, random, playersPerTeam)`; o formulário de criar rodada lê o formato (`membership.format`).
- Mesa tática: futsal continua no 1-2-1 de sempre; society e campo em linhas de vagas (`assignFormationRows`, `team-pitch.tsx`), cartas com ~30% ou ~22% da largura.
- Posições novas no enum `player_position`: `ZAG`, `LAT`, `VOL`, `MEI`, `ATA` (Zagueiro, Lateral, Volante, Meia, Atacante). O Elenco e o `/admin` mostram só as do formato e o servidor recusa as de outro.
- **Notas e OVR não mudam** (decisão do dono): toda posição que não é goleiro é linha e avalia as mesmas 6 estatísticas; o banco já trata assim. **O Time do Mês continua com 5 cartas** em qualquer formato.

### 2026-12-01 · Mesa de Natal em 3D (Blender) com pisca-pisca piscando
Pedido do dono: a mesa de Natal em SVG ficou chapada; ele queria "algo mais 3D fotorrealista, [...] usar o Blender para criar algo mais bonito, com bolinhas de árvore de Natal, pisca-pisca (piscando de verdade) e caixinhas de presente, com a neve pelos cantos". A arte agora sai de `scripts/blender/mesa-natal.py` (Cycles, vista de cima, 800 × 1480): gramado verde-pinheiro com listras leves e o miolo escuro; galhos de pinheiro com bolas de Natal (metal, vidro laqueado, glitter; vermelho, dourado e verde) penduradas nos cantos de cima; presentes com fita e laço nos cantos de baixo; neve com volume, montinhos e cristais que brilham nos quatro cantos e na borda de baixo; cordão de pisca-pisca em cima e embaixo. **O pisca-pisca pisca sem vídeo:** `public/mesa/natal.webp` tem as lâmpadas quase apagadas e três camadas transparentes (`natal-luzes-a/b/c.webp`, um grupo de lâmpadas cada, com o halo e a luz que a lâmpada joga na neve) ficam por cima, alinhadas pixel a pixel. O `TeamPitch` sobrepõe as camadas só no tema `natal` e anima **só a opacidade** (`cc-xmas-a/b/c` em `globals.css`, cada grupo num ritmo); sem `filter`, `mix-blend-mode` nem `backdrop-filter`; com movimento reduzido as luzes ficam paradas e acesas. A versão em SVG (`prototipos/mesa-natal.cjs`) saiu de uso.

### 2026-12-01 · Tema de Natal em dezembro e mesa tática natalina
Pedido do dono: "Natal na mesa" (a mesa tinha voltado ao campo neutro, porque dezembro não tinha tema). Entrou o tema `natal` em `CARD_THEMES` (1 a 31/12): mesa tática com cenário de Natal (`public/mesa/natal.webp`, `prototipos/mesa-natal.cjs`: bolas penduradas e pisca-pisca em cima, pisca-pisca e neve assentada embaixo, flocos nas bordas, miolo escuro), slide "Natal na pelada" na Home, aviso de vencedores e abertura dos prêmios em vermelho e verde, e o fundo do story. Os prêmios continuam na carta-base de Natal (`awardRoupa`); a Loja e os pacotes seguem o evento Destino. As cartas ganhas em dezembro ficam gravadas com o tema `natal`.

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O que foi decidido até hoje está em `conhecimento.md`.
