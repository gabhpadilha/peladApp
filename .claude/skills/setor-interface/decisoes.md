# Decisões · Interface

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-06 · Insígnias em todas as visualizações da carta
- **O quê:** o arco de até 3 insígnias (`CardWithBadges`) aparece também no Início (Minha carta), nos três rankings do Placar, na mesa tática, no visualizador em tela cheia e nas telas de dar nota (folha da mesa e passo a passo). Numa lista ou time em que alguém tem insígnia, todas as cartas reservam a faixa do arco (`hasBand`, `anyHasBadges` em `components/badge-arc.tsx`) para ficarem alinhadas; sem ninguém com insígnia, nada muda. Na mesa, o selo "Você" fica embaixo do arco. Fora: vitrine de skins, Minhas skins e Comunidade (sem dados de insígnia).
- **Por quê:** o dono do app: "Eu gostaria que as insígnias aparecessem em todas as visualizações da carta"; prévia aprovada ("Aprovado").

### 2026-12-05 · Conferência: todo prêmio individual aparece como insígnia
- **O quê:** revisão das telas depois da troca. Viraram insígnia: o feed da Comunidade (insígnia em cima da carta, `AwardedCard`), a Coleção vazia (insígnias bloqueadas com halo no lugar das cartas), os slides da Home (Time do Mês e Campeão do Mês, e o leque do evento), os textos ("As duas insígnias saem na última quinta", "A insígnia vem com o visual do evento"), a página de apresentação e os objetivos do mês ("Ganhar 1 insígnia", migration `20261205130000_goal_labels_badges`). A Rodada (resumo) já usava `AwardedCard`. A revelação fica como está (decisão do dono).
- **Ficou de fora:** os Termos e a Privacidade ainda falam em "cartas especiais" (texto jurídico, com versão e aceite: mudar com o setor Jurídico).
- **Por quê:** o dono do app: "ver se tudo que era premiação individual se tornou insígnia".

### 2026-12-05 · Insígnias na carta: "Na sua carta" na Coleção, e o arco no atleta e em Eu
- **O quê:** a Coleção ganhou a seção "Na sua carta" (a carta com o arco, vagas livres tracejadas e "Tirar" em cada uma; na Coleção de outro jogador, só a carta dele, se tiver insígnias). No painel da insígnia, "Colocar na carta" / "Tirar da carta"; com 3, o painel pede qual sai. Na estante, a que está na carta tem um selo lima. A carta do atleta e a de Eu mostram o arco quando o jogador escolheu alguma (`CardWithBadges`); sem nenhuma, a carta fica como antes. A troca aparece na hora e volta se o banco recusar.
- **Por quê:** o dono do app: "já podemos começar a fazer a alteração da galeria, de tudo já", com o arco de até 3 aprovado.
- **Falta:** o arco na mesa tática, nos rankings e na Home (feito em 2026-12-06).

### 2026-12-04 · Aviso de vencedores da Home vira um palco, sem "pacote"
O cartão "Confira os vencedores" da Home tinha cartas em leque com "?", o texto "8 cartas especiais esperando para serem reveladas" e o botão "Abrir o pacote". O dono: "pacote remete ao que tem na loja, que é o pacote de skin", "8 cartas especiais... remete a como se fosse 8 cartas que eu tenho para abrir e ganhar skin, e daí fica confuso", "abrir o pacote, sem chance". De duas prévias (A, palco; B, pódio), escolheu a A ("achei que a A ficou melhor").
- **Visual:** à direita, um palquinho com a cortina vermelha aberta (`curtain-panel`, a mesma da revelação), holofote balançando (`curtain-beam`) e o troféu dourado no centro; fundo vermelho-cortina com borda dourada, igual em todo mês (as cores por tema saíram).
- **Textos:** "Rodada N fechada", "Confira os vencedores", "Melhor Jogador, destaques e a zoeira da rodada. Veja quem levou cada prêmio." e o botão **"Revelar os vencedores"** com troféu. O aviso não conta cartas.
- Regra: o caminho dos prêmios da rodada (vencedores) não fala em pacote; pacote é só o de skin. Código: `app/_components/winners-banner.tsx`; o texto do fechar rodada também (`close-match-button.tsx`).

### 2026-12-04 · Slider da Home: capa do evento em primeiro, patch notes em segundo
Pedido do dono: "muda o patch notes para o segundo slide e mantenha o primeiro com a capa do evento". Enquanto houver lançamento de pacotes (`packDrop`), ele abre o slider; os patch notes do mês vêm logo depois. Sem lançamento, os patch notes voltam a ser o primeiro.

### 2026-12-03 · Loja nova: vitrine com destaque e capas em imagem
A Loja seguiu rasgada no Android depois de três correções, e o dono pediu para "redefinir a tela da loja". Aprovado com a prévia ("gostei desse layout"):
- **Vitrine:** o pacote mais caro (Craque) num cartão em destaque, com selo "Destaque de Natal" (em dezembro; "Destaque" nos outros meses), capa grande, texto da faixa, barra de chances por raridade (as duas mais altas escritas embaixo) e o botão de preço largo. Os outros pacotes ficam numa lista compacta (capa pequena, nome, texto e preço). Tocar no preço abre o mesmo painel de compra de antes.
- **Capas em imagem:** na Loja a capa é um WebP pronto (`ShopPackCover` em `app/loja/_components/shop-pack-cover.tsx`); mês sem imagem cai na capa em código. Imagem é o que o Android desenha com mais segurança.
- Os kits de 3 e 5 pacotes da prévia ficaram para depois: o dono vai definir os pacotes novos em outra sessão.

### 2026-12-03 · Listras da capa do pacote desenhadas como linhas (Loja rasgada no Android, 3ª tentativa)
O dono confirmou que só a Loja quebra, logo ao abrir. No print, as faixas quebradas ocupam a largura toda (blocos de desenho do Chrome do Android) exatamente onde estão as capas grandes; cabeçalho e barra de baixo intactos. A capa do Destino (desde 2026-12-01) tinha duas listras cruzadas de `repeating-linear-gradient` com menos de 1 px. Agora as listras (Destino e Toró) são linhas num SVG (`Stripes` em `components/pack-cover.tsx`), com o mesmo visual. Regra: nada de `repeating-*-gradient` com faixas de menos de 1 px; textura fina vai em SVG.

### 2026-12-03 · Cabeçalho e barra de baixo sem desfoque de fundo (Loja ainda rasgada no Android)
A neve em canvas não resolveu sozinha: a Loja seguiu rasgada logo ao abrir. Segunda suspeita: o `backdrop-blur` do cabeçalho e da barra de baixo, com as luzes de Natal piscando dentro deles e a neve mudando atrás a cada quadro. Os dois agora têm fundo sólido (`bg-background`), sem desfoque. A capa do pacote trocou o serrilhado do `clip-path` de `cqw` para % (mesmo desenho). Regra: nada de `backdrop-blur` em barra que tenha animação dentro ou atrás.

### 2026-12-03 · Neve de Natal desenhada num canvas (Loja rasgada no Android)
O dono mandou um print da Loja no Android: faixas horizontais, capas dos pacotes sem fundo e peças fora do lugar. Causa provável: os 32 flocos de neve eram `<span>` animados com `transform` (`will-change`) atrás do conteúdo (`-z-10`); cada um virava uma camada da GPU e o Chrome promovia quase todo cartão por cima deles. Na Loja (longa, muitas capas) a memória de vídeo acabava. A neve agora é um `<canvas>` só (`SnowCanvas` em `components/christmas-decor.tsx`), com o mesmo visual, pausada com a aba escondida e desligada com "reduzir movimento"; saiu o `@keyframes xmas-fall`. Regra: efeito com muitas peças animadas atrás do conteúdo vai num canvas, não em vários elementos com `transform`.

### 2026-12-01 · Minhas cartas mais enxuta: sem o topo "Em uso", uma linha de filtros e a carta em uso discreta
Pedido do dono: "excesso de informação" no topo de Minhas cartas e "tem muito filtro". Aprovado com a prévia ("ficou bom assim"):
- Topo: só "Minhas cartas N". Saíram a frase de apoio, o "Ver a Loja" (está na barra de baixo) e o destaque "Em uso" (a carta em uso já aparece grande no topo de Eu).
- Busca só com mais de 9 cartas (`SEARCH_MIN`). Filtros numa linha: Todas e as 4 raridades. Saíram Outras, À venda e Repetidas (as bolinhas ao lado do nome mostram); a legenda das bolinhas só aparece quando alguma existe.
- Carta em uso: nome em lima e um traço curto lima embaixo da carta (`CardGridTile` `isSelected`). Recusados: a bolinha lima e o contorno lima em volta da carta ("muito brusco, destacado demais, quase colando no texto").

### 2026-12-01 · Objetivos dentro do cartão "Minha carta" da Home e o cartão alinhado
Pedido do dono: os objetivos "são uma coisa particular do jogador" e "ficam muito escondidos: o pessoal abre a Home e nem sabe que tem objetivo". Aprovado com a prévia:
- `GoalsCard` virou uma linha em destaque (contorno e fundo lima) dentro do `MyCardSummary` (prop `footer`), embaixo de Desempenho e Coleção: "Objetivos do mês", 3 bolinhas e uma frase que muda ("Escolha 3 e ganhe até 3 pacotes", "1 de 3 cumpridos · 30 dias", "1 pacote ganho para abrir" em amarelo). Saiu a lista separada da Home.
- Topo do cartão: carta e informações em duas metades iguais, cada uma centralizada (pedido: "tá tudo meio jogado à esquerda"); no celular a carta ficou com metade da largura.

### 2026-12-01 · Rodadas enxuta: "Criar rodada" em painel e o resumo da última rodada fora da Home
Pedido do dono: "em vez de ter esse card aberto com todos os atletas, com a data, com tudo, um botão criar rodada que abre um modal" e levar "o resumo da rodada anterior da tela inicial da home para rodadas". Aprovado com a prévia:
- Rodadas: título, o botão "Criar rodada" (só organizador; `create-match-sheet.tsx`, painel de 94% da tela, sem foco automático na data para o iPhone não abrir o seletor), o resumo da última rodada (`latest-round-card.tsx`, movido de `app/_components/`, dados em `get-latest-round.ts`) e a lista de rodadas. Saiu o parágrafo de explicação do topo. O `NewMatchForm` ganhou o modo `bare` e segue para a página da rodada ao criar.
- Home: sem o resumo da última rodada; a novidade da rodada fechada segue no "Agora" (aviso dos vencedores).
- Atenção: no `SheetContent` de baixo, altura fixa precisa de `data-[side=bottom]:h-[…]` (o `data-[side=bottom]:h-auto` do componente vence um `h-[…]` simples).

### 2026-12-01 · Topo de Eu centralizado, sem o título "EU"
Pedido do dono: "Aquele Eu não faz sentido... o Magrão sou eu e tem um Eu, fica uma informação dúbia" e "o espaçamento entre a carta e o Magrão tá estranho, fica um espaço negativo do lado direito". Aprovado com a prévia: `MeHero` (`app/eu/_components/me-hero.tsx`) com tudo centralizado: a carta (58% da largura, até 240 px, abre o visualizador), o apelido como título da página, "posição · Nível N · pelada" numa linha e o saldo de CanchaCoins. Saíram o título "EU" e o nome da pelada no alto.

### 2026-12-01 · Interface mais enxuta: listas agrupadas no lugar de cartões empilhados
Pedido do dono: "deixar o app mais enxuto possível, com menos informação bagunçada... sem perder nenhuma função", "aos poucos, sem grandes alterações". Novo padrão `components/menu-list.tsx` (`MenuList`, `MenuLink`, `MenuDisclosure`, `MenuBadge`): várias portas numa caixa só, linha de 52 px com ícone, título curto, detalhe pequeno à direita e a seta; o texto longo fica do outro lado. Aprovado com a prévia:
- **Loja:** "Como ganhar CanchaCoins" virou uma linha que abre a tabela num painel de baixo (`coin-rules.tsx`).
- **Home:** os objetivos numa linha só ("Objetivos do mês"; a Comunidade saiu depois, a pedido do dono: "já está na navbar"); os objetivos viraram uma linha com 3 bolinhas (cumprido, escolhido, vaga livre), os dias que faltam ou o pacote ganho. O Painel da plataforma saiu da Home (fica em Eu).
- **Eu:** "Gestão" (Gerenciar elenco, Painel da plataforma com a contagem de pedidos de exclusão) e "Conta" (Notificações, Você na Comunidade, Seu nome e apelido, Sua senha, Apagar minha conta, cada uma abre na própria linha). Saiu o `AccountDisclosure`; o `PushCard` ganhou o modo `bare`. Sua foto e Sair continuam iguais. Depois, "Minha carreira" (Estatísticas e Coleção) saiu de Eu, a pedido do dono ("não vejo a necessidade se já estão na home": as duas portas estão embaixo da carta na Home); `getMe` deixou de calcular a posição no ranking e as cartas especiais.
- Use este padrão para qualquer porta ou ajuste novo, em vez de um cartão com título e frase.

### 2026-12-01 · Coleção agrupada por mês, com os meses antigos fechados
Pedido do dono: simular 20 meses de prêmios e ver se a galeria aguenta "sem excesso de scrolls". Na simulação (95 cartas), a página tinha 6.963 px (8 telas), o grupo "Clássica 2027" juntava 44 cartas iguais, o Time do Mês de dezembro (carta Clássica) furava a ordem e o celular montava 83 imagens e 56 animações. Aprovado:
- Grupos por mês do jogo ("Maio 2028"), do mais novo para o mais antigo (antes: evento e ano).
- Os 2 meses mais recentes abertos; os outros fechados numa linha com o mês, a contagem e os ícones dos prêmios, que abre ao toque. Com filtro ativo, todos abrem (a lista é curta).
- Só as cartas dos meses abertos são montadas.
- Resultado na mesma simulação: 2.327 px (menos de 3 telas), 9 imagens, nenhuma animação de fora da tela.

### 2026-12-01 · Mesmo padrão de galeria na Loja e na Coleção
Pedido do dono ("aplicar esse mesmo padrão tanto na galeria da loja quanto na galeria da premiação"), aprovado com as prévias. O padrão da carteira virou componente compartilhado (`components/card-grid.tsx`: `CardGrid`, `CardGridTile`, `UniformCard`, `StatusDot`), usado em Eu → Minhas cartas, na Loja e na Coleção do atleta; o antigo `CardSkinTile` saiu.
- **Loja:** nome em cima com o preço ao lado (moeda; amarelo se dá para comprar, cinza se falta saldo; cadeado e nível se bloqueada). Tocar abre o painel de compra, agora também na bloqueada ("Libera no nível N"). O preço riscado da promoção fica só no botão de compra.
- **Coleção:** filtros numa grade de 2 linhas (ícone do prêmio e contagem, sem rolar para o lado); grupos por evento no estilo da carteira; o nome do prêmio em cima (a rodada já vem na faixa da carta). Data, resultado, "Compartilhar nos stories" e "Publicar no feed" foram para o painel da carta. Nomes longos são cortados na grade.

### 2026-12-01 · Minhas cartas vira carteira (busca, filtros e grupos por raridade)
O dono não aprovou a galeria alinhada abaixo ("bagunçado, não consigo sentir um padrão de visualização, cartas que tem menos botões em baixo do que as outras... uma carteira com muitas skins se torna quase inviável de procurar algo"). Em Eu → Minhas cartas, `CardWallet` (`app/eu/_components/card-wallet.tsx`):
- **Mesmo cartão para todas:** só o nome e a carta, 3 por linha no celular, sem botões embaixo. Pedido do dono ao aprovar: "todas as cartas devem ter o mesmo tamanho visual, nenhuma maior ou menor"; as de moldura já ocupam os 84% do meio da caixa (`isTrimmedCard`), e a carta sem moldura (a base) ganha a mesma sobra de 8% (medido: o miolo de todas com 89 a 92 px de largura num celular de 390 px).
- **Nome em cima e selos em bolinhas** (aprovado pelo dono): nada por cima da carta ("o que importa é o design da carta"). O nome fica em cima, pequeno (12 px, cinza) e alinhado à borda do miolo da carta (sobra de 8% da caixa); embaixo ele ficava ambíguo entre as fileiras. O estado vira bolinhas de 6 px ao lado do nome (`Seal`): lima = em uso, branca = repetida, âmbar = à venda, com a legenda embaixo dos filtros; preço e cópias por extenso ficam no painel da carta. Sem o filete de raridade (o grupo já diz). Tentativas recusadas: selos grandes de formatos diferentes atravessando a borda; selos numa linha embaixo do nome; bolinhas grandes no fim do nome, sobre a faixa dos números e no canto da carta.
- **Achar fácil:** a carta em uso fixa no topo ("Trocar"); busca pelo nome sem acento; filtros em duas linhas fixas, **sem rolar para o lado** (pedido do dono: "gosto de tudo dentro da página sem scroll lateral"): Todas e as 4 raridades (cristal e contagem) em cima, Outras, À venda e Repetidas embaixo; filtro sem carta fica apagado, não some. Cartas em grupos (Lendárias, Épicas, Raras, Comuns, Outras), em ordem alfabética.
- **Ações num painel de baixo:** tocar numa carta abre a carta grande, raridade, evento, cópias e as ações daquele estado (Usar esta carta, Vender uma cópia ou Vender no Mercado, Cancelar o anúncio), sempre na mesma ordem; quando não dá para vender, o painel explica. A carta grande ainda abre o visualizador.
- A Loja continua com o `CardSkinTile` da entrada abaixo.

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
