# Decisões · Interface

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-01 · Galeria de skins (Minhas cartas e Loja) alinhada
O dono achou a galeria de Eu → Minhas cartas "feia" e pediu "mais bonita, padrão, com espaçamentos iguais". `CardSkinTile` refeito: o cartão ocupa 3 linhas da grade (`row-span-3` + `subgrid`), então carta, nome e ações ficam na mesma altura em toda a fileira; respiro igual nos quatro lados (`p-3`); a raridade virou etiqueta compacta (`RarityLabel compact`: cristal pequeno e o nome na cor da raridade; a versão grande segue no visualizador, na folha de venda e no pacote); a Padrão mostra "Carta base" na mesma linha. Avisos encurtados para uma linha ("Não pode ser vendida", "Use outra para vender"); "Usar" e "Vender" com texto de 14 px e o ícone do "Vender" só do `sm:` em diante. Vale também para a Loja (mesmo componente). A lista precisa ser `grid` para o `subgrid` funcionar.

### 2026-12-01 · Enfeites de Natal na interface
Pedido do dono: "personalizar a UI para o tema de Natal, detalhezinhos, neve na logo, pisca-pisca", "minimalistas, nada muito exagerado". Das prévias (A pisca-pisca, B neve, C bolinhas), ele escolheu juntar A e B; pediu a neve da logo "mais minimalista ainda, mais no cantinho" e o pisca-pisca "mais foto realista, pendurado na linha inferior do cabeçalho e na linha superior da navbar". Aprovou a versão final ("ficou ótimo").
- `components/christmas-decor.tsx`: `ChristmasLights` (lâmpadas de vidro em gota com soquete verde, fio verde-escuro trançado em curvas, halo que acende e apaga em ritmos diferentes; 8 embaixo do cabeçalho, 4 nos vãos entre os ícones da barra de baixo), `ChristmasSnowfall` (32 flocos caindo devagar atrás de tudo, `-z-10`: os cartões escondem, aparece nas laterais e vãos) e `ChristmasLogoSnow` (montinho de neve no canto de cima, à direita, da marca do cabeçalho).
- Período em `lib/christmas.ts`: dezembro inteiro (01/12 a 31/12), some sozinho em janeiro (decisão nossa, junto com o evento Destino). A data é lida no aparelho (horário de Brasília), então a página cacheada não depende do dia.
- Movimento reduzido: as luzes ficam acesas paradas e a neve não aparece. Sem `filter` nem `mix-blend-mode` (iPhone).
- Fora: a tela de dar notas (cabeçalho próprio), a apresentação e o login.

### 2026-12-01 · Altura do slider de novidades e propaganda só com as cartas mais atrativas
Pedido do dono: "ajusta a altura do slider" e "pra fazer propaganda dos pacotes, usa sempre as cartas do evento que são mais atrativas". O carrossel estica todos os slides até a altura do mais alto, e o lançamento do Destino (730 px) deixava a Loja com um buraco enorme.
- `PackDropSlide` mais compacto (572 px no celular): título numa linha, subtítulo curto ("3 lendárias e 8 épicas…"), destaque menor (`max-w-[18rem]`), nome e raridade lado a lado, fileira de baixo menor.
- Fileira de baixo e propaganda: **só lendárias e épicas chamativas**, nunca comuns ou raras de runas. Destino: Rajada, Labareda e Cartada (antes Labareda, Runas e Forja).
- Slide da Loja durante um lançamento (`PackDrop.shopFan`/`shopText`): leque com as cartas do evento (Destino: Rajada, Tormenta, Cartada) em vez de Safira, Esmeralda e Ícone; meta "Pacotes do evento até …".
- `Slide` ganhou um "palco" (fundo escuro com brilho suave) atrás do visual: a sobra de altura vira palco em vez de buraco. Leque das cartas maior (`max-w-80`).

### 2026-12-01 · Slide de lançamento do Destino na Home
Entrada de dezembro em `PACK_DROPS` (`app/_components/pack-drop-slide.tsx`): Destino no meio, Tormenta e Embuste dos lados e, embaixo, uma skin de cada outra raridade (Labareda, Runas e Forja). A fileira de baixo passou a mostrar a raridade de cada skin (antes dizia "Épica" em todas).

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O que foi decidido até hoje está em `conhecimento.md`.
