# Decisões · Estúdio de cartas

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-06 · Revelação dos vencedores num salão só, sem emendas
O dono do app quer a noite de premiação "bem fluida", "tudo na mesma temática", sem "uma montagem mal feita de quadros" nem "um Frankenstein" de animações diferentes. Em vez de um vídeo por prêmio, uma cena única do Blender (o salão de premiação) com a câmera andando pela ordem da noite (cortina, destaques, Time do Mês, Bola Murcha, Melhor Jogador, Campeão do Mês), cada parada terminando numa pose parada de onde o trecho seguinte começa, e trechos de ligação para pular as paradas do mês. A cortina e a Bola Murcha também são refeitas dentro do salão. Renders na placa de vídeo do computador do dono. Detalhes na atualização de 2026-12-06 de `docs/superpowers/specs/2026-12-05-revelacao-insignias-design.md`.

### 2026-12-05 · Story do "Compartilhar" no pedestal da premiação, com a insígnia
- **O quê:** o story (1080×1920, `lib/story-canvas.ts`, ainda desenhado no canvas por causa do iPhone) deixou de mostrar a carta de prêmio antiga. Agora: o fundo do pedestal da premiação (`public/revelacao/melhor-jogador-poster.jpg`), a carta do jogador com a skin dele (caixa igual para toda skin, como a `UniformCard`) com a base no centro do círculo de luz (73,4% da altura), sombra de contato e reflexo apagado no chão, e a insígnia com halo e flutuantes em cima (mesma régua do `BadgeTile`). Textos: logo, pelada · evento, "NOVO TÍTULO", o prêmio, "Rodada N" (o mês nos prêmios do mês), o apelido e o resultado. O rodapé "CARTA DE PRÊMIO" saiu.
- **Por quê:** o dono do app aprovou a prévia: "Agora tá perfeito".
- **Limite conhecido:** o canvas desenha a carta pelas contas da carta-base; skins com layout próprio (Rajada, Lenda, as de Natal e outras com `contentPad`, `nameDrop`, `statsLift`) saem com nome e números um pouco fora do lugar no story. A arte que vaza (`overflow`) já entra; os raios animados e as flutuantes da skin, não.

### 2026-12-05 · Arco sempre centrado e a estante com o halo
- **O quê:** o arco na carta é sempre centrado pela quantidade: 1 no meio, 2 lado a lado no meio, 3 no arco (a Coleção deixou de mostrar vagas tracejadas, que puxavam as insígnias para a esquerda). Na estante da Coleção, cada insígnia aparece com o halo e as flutuantes (`BadgeTile`), na mesma régua do arco (o halo enche o quadrado), 3 por linha no celular.
- **Por quê:** o dono do app: "quero que fique sempre centralizado"; e "na galeria, eu gostaria que aparecesse o detalhe do arco também em volta da insígnia, que a gente teve trabalho para fazer".

### 2026-12-05 · Halo e flutuantes só nas conquistas grandes; Destino com Natal ganha camadas
- **O quê:** só Melhor Jogador (ouro), Time do Mês (roxo) e Campeão do Mês têm halo e peças flutuando, em todas as coleções (`LAYERED_FRAMES` em `lib/badge-themes.ts`); destaques da rodada e Bola Murcha ficam só com a insígnia. No arco, a insígnia sem halo fica do tamanho do corpo do Melhor Jogador da mesma coleção. O Destino com Natal ganhou anel de pedrinhas de runa com neve (ouro e roxo, 172%) e de obsidiana com veios de ouro (Campeão, 182%), e no ouro 4 flutuantes (lasca de runa, floco de neve, pinheiro, pepita de ouro). A folha esmeralda foi recortada mas não é usada.
- **Por quê:** o dono do app: "manter esse detalhe mais premium somente nas que são conquistas maiores: o melhor da rodada, o melhor do mês e time do mês"; e o Destino "ficou menos premium do que as mais antigas".

### 2026-12-05 · Arco de até 3 insígnias, com halo e flutuantes, todos do mesmo tamanho
- **O quê:** a carta mostra até 3 insígnias (antes 4), cada uma com 23% da largura e 37% entre os centros, com o halo girando e as peças flutuando. Em cima da carta, todo halo fica do mesmo tamanho (150% da insígnia padrão: a gota, de 180%, encolhe) e o ponto do arco é o centro do halo; a insígnia sem halo ocupa o mesmo lugar (`arcFit`). A coleção do Destino com Natal vai ganhar anel e flutuantes, mantendo a runa (`docs/cartas/insignias/prompt-destino-natal-camadas.md`; script com `--so-camadas`).
- **Por quê:** o dono do app: "se não vai aparecer na carta não tem nem sentido fazer esses detalhes a mais"; escolheu 3 depois de ver 2 e 3 lado a lado ("3 ficou bem ok"), pediu "tudo no tamanho igual" (a gota ficava maior e o espaço até a caveira, estranho) e elementos para o Destino, que "ficou menos premium do que as mais antigas".

### 2026-12-05 · Arco de insígnias: até 4, maiores e mais perto da carta
- **O quê:** no máximo 4 insígnias no arco (`MAX_ARC_BADGES`), cada uma com 21% da largura da carta (antes 17%), arco mais aberto (raio de 110%, antes 75%; 12,5° entre vizinhas, antes 15°), faixa de 35% (antes 32%) e espaço até a carta de 2% (antes 12%; a caixa uniforme da carta já dá folga aos enfeites das skins).
- **Por quê:** o dono do app achou 5 demais e pediu as insígnias um pouco maiores e mais perto da carta, depois de ver uma carta com insígnias de Halloween, Toró e Natal misturadas.

### 2026-12-05 · Insígnias de novembro (Toró) em camadas: gota e nuvem
- **O quê:** prêmios de novembro (`temporal`) com gota para a rodada (ouro no Melhor Jogador, azul-elétrico nos destaques, lama na Bola Murcha) e nuvem de tempestade para o mês (roxa no Time do Mês, obsidiana com veios de ouro no Campeão do Mês). Halo de nuvem nas gotas (180% da largura, campo `haloSize`, para o anel grosso envolver a gota alta) e de faíscas e chuva nas nuvens. A placa de lama ganhou `plateInk` claro (a rodada escura sumia na lama); a abóbora podre também. Peças sem máscara (vieram antes do passo novo): medidas com régua ampliada e conferidas por pixel no navegador.
- **Por quê:** pedido do dono do app: as coleções dos meses passados com formato próprio, para não aparecer o desenho de dezembro.

### 2026-12-05 · Máscara colorida das áreas de informação nas peças do Gemini
- **O quê:** cada peça de insígnia aprovada ganha uma segunda edição no Gemini com a face do selo em verde #00FF00, a do medalhão em magenta #FF00FF e a da placa em ciano #00FFFF (`<peça>-mascara.png`). `scripts/cartas/recortar-insignia-camadas.py` mede as três áreas pela máscara e alinha a edição com a arte. No Halloween, a marca do selo ficou menor (48% do selo nas abóboras, 36% nas caveiras, campo `markScale`), e o halo da abóbora fica no centro do anel de galhos e no meio do corpo, sem o cabo (`haloAt`).
- **Por quê:** o dono do app pediu para acabar com o retrabalho de achar o centro do logo, do ícone e da rodada em 3 ou 4 rodadas de ajuste.

### 2026-12-05 · Insígnias de outubro (Halloween) em camadas: abóbora e caveira
- **O quê:** os prêmios de outubro deixam de usar a runa do Destino. Rodada = abóbora (ouro no Melhor Jogador, cobre nos destaques, podre na Bola Murcha); mês = caveira (roxa no Time do Mês, obsidiana com ouro no Campeão do Mês). Cada peça do Gemini é uma folha com corpo, halo e flutuantes, separada por `scripts/cartas/recortar-insignia-camadas.py` em `public/insignias/halloween/` (medidas do selo, medalhão e placa conferidas à mão no desenho de `docs/cartas/insignias/halloween/conferencia/`). No `Badge`, `isLayered` liga o halo girando atrás (150% da largura, centrado no medalhão, 40 s por volta) e os 4 flutuantes (morcegos, brasa, folha) só nas vistas grandes: revelação, painel da insígnia e Coleção aberta. No arco e nas listas, só o corpo. A caixa continua 0,8417 e o layout interno, travado.
- **Por quê:** pedido do dono do app: formato próprio de cada campanha, montado em camadas como as skins, para os prêmios antigos não aparecerem com o desenho de dezembro.

### 2026-12-05 · Insígnia na premiação: acima da carta, nunca por cima, e carta do mesmo tamanho em toda skin
- A insígnia vai **acima** da carta (`AwardedCard`, `reveal-star.tsx`); por cima "tampa a informação". A animação de ela entrar grande e voar até a carta foi recusada ("passa por dentro da borda da carta... muito remendado").
- Pequena, o ícone e a rodada não se leem: onde ela não pode crescer, **tocar abre grande** num painel (`BadgeDetailButton`).
- **Lenda e Ícone** saíam ~4% e ~3% maiores que as outras skins (medido com as 46 skins lado a lado; o dono: "a do Beto parece maior"): `UniformCard` dá a elas uma sobra de 2% e 1,5% (`TRIM_FIX` em `card-grid.tsx`).

### 2026-12-04 · Capas do Pacote do Mês e do Pacote Lendário
O dono não gostou das capas provisórias (roxa e dourada, em moldura simples): "foge do padrão dos nossos pacotinhos". Prévia aprovada ("gostei"): as duas usam o **mesmo molde** dos pacotes das faixas (`PackCoverBase` em `pack-cover.tsx`: serrilhado, tampa, moldura, marca, CANCHA CLUB, nome, legenda e selo) e se diferenciam pela cor, por um desenho próprio e por um **brilho metalizado na diagonal** que só elas têm (`FoilSheen`).
- **Pacote do Mês:** platina (`226,232,240`), folhinha de calendário ao fundo com 25 dias marcados e sombra no miolo para não brigar com o texto; "5 skins · 25 dias", selo "Bônus diário".
- **Pacote Lendário:** o laranja da Garra (`251,146,60`), chamas em traço nas laterais e brasa no pé; "3 skins · 1 lendária", selo "Garra cheia".
- Recusadas na mesma prévia: Do Mês em turquesa ou rubi e Lendário em ouro (parecido demais com o Craque).
- Código em `components/special-pack-cover.tsx`; o vídeo de patch notes de dezembro foi reexportado com a capa nova.

### 2026-12-04 · Peças flutuantes em todo tamanho de carta
O dono reparou que em alguns lugares as lendárias apareciam sem o anel que gira atrás: "queria que aparecesse em todas as visualizações o design completo". As peças flutuantes (`floaters`: o anel, o círculo ou a fumaça girando atrás e as runas, pedras e gotas em volta) sumiam nas cartas com menos de 150 px (`@max-[150px]:hidden` no `FloaterPieces` de `cancha-card.tsx`), ou seja, nas grades da Loja, de Minhas cartas, da Coleção e dos patch notes. A regra saiu: aparecem em qualquer tamanho, inclusive nas miniaturas de 48 px (conferido em grades de 4 e 3 por linha; as peças cabem no vão entre as cartas). Com "reduzir movimento", continuam paradas. O medalhão do prêmio nas cartas pequenas continua escondido (é outra regra).

### 2026-12-03 · Capa do pacote de dezembro com toque de Natal, exportada em imagem
Pedido do dono: "referenciar o Natal na capa dos pacotes"; escolheu "Destino com toque natalino" e a arte montada em código. Aprovado com a prévia:
- `ChristmasPackCover` (`components/pack-cover-christmas.tsx`): a capa do evento do mês com pisca-pisca na tampa, neve acumulada na emenda e uma fita vermelha com laço no canto direito.
- Não vai direto para a tela: `node scripts/cartas/capas-pacote.mjs 2026-12` (com o `npm run dev` ligado) abre `/auth/capas-pacote?mes=2026-12` e grava `public/pacotes/2026-12-{A,B,C,D}.webp` (560 × 854, fundo transparente). Mês novo com imagem: exporte e acrescente o mês em `COVER_IMAGE_MONTHS` (`app/loja/_components/shop-pack-cover.tsx`).
- Por quê: a capa em CSS aparecia rasgada na Loja em alguns Androids. Abertura de pacote, Meus pacotes e Home seguem com a capa em código.

### 2026-12-01 · Medalhão nas vitrines de prêmios
Na Home, o slide do ranking mostrava o Time do Mês e o Campeão do Mês como duas cartas vermelhas iguais: na vitrine (`ShowcaseCard`, modo `pure`) o medalhão não aparecia, e ele é o que diferencia os prêmios da carta-base. O dono escolheu mostrar o medalhão ("fica mais coerente") em vez de voltar às cartas próprias dos prêmios do mês. `showMedal` na `ShowcaseCard`/`CanchaCard`: medalhão redondo no centro, em qualquer tamanho. Usado no slide do ranking e no leque do slide de prêmios da rodada.

### 2026-12-01 · Destino com o capuz 3D e as comuns e raras de dezembro
- **Destino:** o capuz pintado da moldura tinha o miolo transparente ("a toca vazada"). Trocado pelo capuz 3D aprovado no teste do Blender (2026-11-11), menor e assentado em cima da moldura, para não cobrir o apelido (com 262 px de largura cobria). `scripts/cartas/destino-capuz.py` apaga o pintado, refaz o trilho de aço e grava `premium-destino-vaza-v2.webp`. O dono pediu "quero ela completa".
- **Comuns e raras de dezembro:** o dono pediu para fazer aqui, "designs mais genéricos só para encher os pacotes", um desenho por raridade girando a cor, e depois "mais umas 2 de cada, pra ter bastante". Comuns Forja, Geada, Brasa, Ferro, Bronze e Sombra (ferro escovado com runas gravadas, tubo de neon); raras Runas, de Gelo, de Fogo, de Ouro, Arcanas e de Prata (fileiras de runas acesas, moldura de ferro com runas nos cantos). `prototipos/forja-runas.cjs`. Aprovadas ("Boa") e postas nos pacotes de dezembro pelo `supabase/scripts/pack-set-2026-12-comuns-raras.sql`.
- **Capa dos pacotes de dezembro:** padrão de runas (`PACK_PATTERNS["2026-12"]`, tipo `runes`, "Destino · Dez 2026").

### 2026-11-30 · Blender para todas as animações
O dono do app: "as do Blender são importantíssimas para o projeto, nossas animações serão todas por lá, animação das cartas etc.". Instaladas as skills `blender-pro-workflow`, `blender-animation`, `blender-rendering`, `blender-materials` e `blender-lighting` (`roble3/cc-blender-skill`).

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O que foi decidido até hoje está em `conhecimento.md`.
