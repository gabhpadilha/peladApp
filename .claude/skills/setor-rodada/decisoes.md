# Decisões · Rodada

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-01 · Mesa de Natal em 3D (Blender) com pisca-pisca piscando
Pedido do dono: a mesa de Natal em SVG ficou chapada; ele queria "algo mais 3D fotorrealista, [...] usar o Blender para criar algo mais bonito, com bolinhas de árvore de Natal, pisca-pisca (piscando de verdade) e caixinhas de presente, com a neve pelos cantos". A arte agora sai de `scripts/blender/mesa-natal.py` (Cycles, vista de cima, 800 × 1480): gramado verde-pinheiro com listras leves e o miolo escuro; galhos de pinheiro com bolas de Natal (metal, vidro laqueado, glitter; vermelho, dourado e verde) penduradas nos cantos de cima; presentes com fita e laço nos cantos de baixo; neve com volume, montinhos e cristais que brilham nos quatro cantos e na borda de baixo; cordão de pisca-pisca em cima e embaixo. **O pisca-pisca pisca sem vídeo:** `public/mesa/natal.webp` tem as lâmpadas quase apagadas e três camadas transparentes (`natal-luzes-a/b/c.webp`, um grupo de lâmpadas cada, com o halo e a luz que a lâmpada joga na neve) ficam por cima, alinhadas pixel a pixel. O `TeamPitch` sobrepõe as camadas só no tema `natal` e anima **só a opacidade** (`cc-xmas-a/b/c` em `globals.css`, cada grupo num ritmo); sem `filter`, `mix-blend-mode` nem `backdrop-filter`; com movimento reduzido as luzes ficam paradas e acesas. A versão em SVG (`prototipos/mesa-natal.cjs`) saiu de uso.

### 2026-12-01 · Tema de Natal em dezembro e mesa tática natalina
Pedido do dono: "Natal na mesa" (a mesa tinha voltado ao campo neutro, porque dezembro não tinha tema). Entrou o tema `natal` em `CARD_THEMES` (1 a 31/12): mesa tática com cenário de Natal (`public/mesa/natal.webp`, `prototipos/mesa-natal.cjs`: bolas penduradas e pisca-pisca em cima, pisca-pisca e neve assentada embaixo, flocos nas bordas, miolo escuro), slide "Natal na pelada" na Home, aviso de vencedores e abertura dos prêmios em vermelho e verde, e o fundo do story. Os prêmios continuam na carta-base de Natal (`awardRoupa`); a Loja e os pacotes seguem o evento Destino. As cartas ganhas em dezembro ficam gravadas com o tema `natal`.

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O que foi decidido até hoje está em `conhecimento.md`.
