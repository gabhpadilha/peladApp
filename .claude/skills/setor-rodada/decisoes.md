# Decisões · Rodada

A mais nova em cima. Formato: `### 2026-12-04 · O goleiro também concorre à Bola Murcha
Na rodada 5 da Fut de Quinta (26/11) o goleiro teve a menor nota (4,5), mas a Bola Murcha foi para o menor da linha (5,6), porque a regra de outubro só olhava a linha. O dono: "obviamente o goleiro também tem que participar". Migration `20261204120000_bola_murcha_with_goalkeeper.sql`: a Bola Murcha é a menor nota da rodada **entre todos, linha ou gol**, como o Melhor Jogador, nas rodadas jogadas depois de 26/11/2026 (as fechadas não mudam). Teste `supabase/tests/goals-flow/bola-murcha-goalkeeper.mjs` (4 verificações) e o de punição segue com 18/18.

### 2026-12-03 · Formatos de pelada: futsal, society e campo
Pedido do dono: "se eu tiver algum cliente que queira society (8 para cada lado) ou campo (11), quero ter na mão já, pronto". Aprovado ("pode mandar ver"); design em `docs/superpowers/specs/2026-12-03-formatos-de-pelada-design.md`.
- O formato é da pelada (`groups.format`, padrão `futsal`; migration `20261203120000_match_formats.sql`), escolhido no `/admin`. Tudo que depende dele mora em `lib/match-format.ts` (`MATCH_FORMAT_INFO`): futsal 5 por time no 1-2-1, society 8 no 3-3-1, campo 11 no 4-4-2, as posições de cada um e o mínimo sugerido para pacote (10, 16, 22).
- Sorteio: `draftMatch(players, random, playersPerTeam)`; o formulário de criar rodada lê o formato (`membership.format`).
- Mesa tática: futsal continua no 1-2-1 de sempre; society e campo em linhas de vagas (`assignFormationRows`, `team-pitch.tsx`), cartas com ~30% ou ~22% da largura.
- Posições novas no enum `player_position`: `ZAG`, `LAT`, `VOL`, `MEI`, `ATA` (Zagueiro, Lateral, Volante, Meia, Atacante). O Elenco e o `/admin` mostram só as do formato e o servidor recusa as de outro.
- **Notas e OVR não mudam** (decisão do dono): toda posição que não é goleiro é linha e avalia as mesmas 6 estatísticas; o banco já trata assim. **O Time do Mês continua com 5 cartas** em qualquer formato.

### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-01 · Mesa de Natal em 3D (Blender) com pisca-pisca piscando
Pedido do dono: a mesa de Natal em SVG ficou chapada; ele queria "algo mais 3D fotorrealista, [...] usar o Blender para criar algo mais bonito, com bolinhas de árvore de Natal, pisca-pisca (piscando de verdade) e caixinhas de presente, com a neve pelos cantos". A arte agora sai de `scripts/blender/mesa-natal.py` (Cycles, vista de cima, 800 × 1480): gramado verde-pinheiro com listras leves e o miolo escuro; galhos de pinheiro com bolas de Natal (metal, vidro laqueado, glitter; vermelho, dourado e verde) penduradas nos cantos de cima; presentes com fita e laço nos cantos de baixo; neve com volume, montinhos e cristais que brilham nos quatro cantos e na borda de baixo; cordão de pisca-pisca em cima e embaixo. **O pisca-pisca pisca sem vídeo:** `public/mesa/natal.webp` tem as lâmpadas quase apagadas e três camadas transparentes (`natal-luzes-a/b/c.webp`, um grupo de lâmpadas cada, com o halo e a luz que a lâmpada joga na neve) ficam por cima, alinhadas pixel a pixel. O `TeamPitch` sobrepõe as camadas só no tema `natal` e anima **só a opacidade** (`cc-xmas-a/b/c` em `globals.css`, cada grupo num ritmo); sem `filter`, `mix-blend-mode` nem `backdrop-filter`; com movimento reduzido as luzes ficam paradas e acesas. A versão em SVG (`prototipos/mesa-natal.cjs`) saiu de uso.

### 2026-12-01 · Tema de Natal em dezembro e mesa tática natalina
Pedido do dono: "Natal na mesa" (a mesa tinha voltado ao campo neutro, porque dezembro não tinha tema). Entrou o tema `natal` em `CARD_THEMES` (1 a 31/12): mesa tática com cenário de Natal (`public/mesa/natal.webp`, `prototipos/mesa-natal.cjs`: bolas penduradas e pisca-pisca em cima, pisca-pisca e neve assentada embaixo, flocos nas bordas, miolo escuro), slide "Natal na pelada" na Home, aviso de vencedores e abertura dos prêmios em vermelho e verde, e o fundo do story. Os prêmios continuam na carta-base de Natal (`awardRoupa`); a Loja e os pacotes seguem o evento Destino. As cartas ganhas em dezembro ficam gravadas com o tema `natal`.

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O que foi decidido até hoje está em `conhecimento.md`.
