# Fábrica de insígnias

O design system das insígnias de prêmio, como a fábrica de skins (`receitas.md`) é o das cartas. Pedido do dono do app em 2026-12-04: "design premium, fotorrealista, bonito, com identidade: toda vez que alguém olhe para essa insígnia, veja que é do Cancha Club", com formato e material que mudam conforme o evento do mês. Projeto completo (o que muda no app): `docs/superpowers/specs/2026-12-04-insignias-design.md`. **No ar desde 2026-12-05** (premiação, Coleção e story), com três coleções: Destino com Natal, Halloween e Toró (`public/insignias/`).

## 1. O que é uma insígnia

O registro de um prêmio ganho jogando: **tipo do prêmio + mês (evento) + rodada**. Não é carta nem skin: fica na estante da Coleção e, se o jogador quiser, em cima da carta dele, num arco, como as estrelas sobre o escudo de um time. Uma insígnia por prêmio ganho (três Melhor Jogador são três insígnias, cada uma com a sua rodada).

## 2. A identidade (o que nunca muda)

Formato e material mudam todo mês; estes quatro elementos ficam em toda insígnia, de qualquer evento, e são o que faz alguém reconhecer o Cancha Club:

1. **A marca no topo.** A "Quadra vazada" (o símbolo do logo) gravada em relevo no alto da insígnia, como o selo de um fabricante, no material do evento. Pequena, mas sempre ali.
2. **O medalhão do prêmio no centro**, com o ícone do tipo de prêmio (os mesmos ícones do app: estrela, chuteira, bola…). O ícone entra em código, nítido, sempre igual.
3. **A placa da rodada embaixo**, com o número ("R14") ou o mês ("DEZ"), em Barlow Condensed ExtraBold. Entra em código.
4. **A cor do aro diz o peso do prêmio**, igual em todos os meses (tabela abaixo).

E duas regras de forma: a insígnia cabe numa caixa de proporção **0,8417** (largura ÷ altura, `BADGE_ASPECT` em `lib/badge-themes.ts`; um pouco mais alta que larga), e a silhueta precisa ser reconhecível em **24 px** de largura (o tamanho dela numa carta da mesa tática).

## 2.1 Layout travado (aprovado pelo dono em 2026-12-04: "quero sempre exatamente nesse posicionamento e nessas proporções")

Referência: `docs/cartas/insignias/destino-natal/referencia-aprovada.png`. **Nunca mude estas regras**, nem para encaixar na carta:

- A insígnia é **uma peça só**: moldura + marca + ícone + rodada, tudo posicionado em **% da própria insígnia** (nada em px). Ela cresce e diminui inteira, sem nada mudar de lugar dentro dela.
- **Marca:** centro do selo medido, largura de **60% do diâmetro do selo**, cor que contrasta com o metal.
- **Ícone:** centro do medalhão medido, caixa quadrada de **56% do diâmetro do medalhão**, traço 1,8, na cor clara do aro.
- **Rodada:** centralizada na placa medida (largura e altura da placa), Barlow Condensed ExtraBold, **8% da largura da insígnia** (`8cqw`).
- Todas as peças do mês na **mesma caixa, centrada no medalhão** (mesma proporção).
- **No arco, a insígnia só gira e muda de tamanho como um todo** (`transform` no contêiner dela). É proibido mexer no que está dentro dela para acompanhar a curva. Conferido em 2026-12-04 com o arco ampliado: o conteúdo fica idêntico à referência, só inclinado.

## 3. As cores do aro (pesos)

| Peso | Cor do aro | Prêmios |
|---|---|---|
| Topo | Ouro | Melhor Jogador, Campeão do Mês |
| Destaque | **A cor do evento do mês** (esmeralda no Destino, azul no Toró…) | Gol da Rodada, Goleador da Rodada, Melhor Atacante, Mais Criativo, Melhor Defensor, Melhor Goleiro |
| Mês | Roxo | Time do Mês |
| Zoeira | O material do mês com acabamento "de segunda mão", no formato padrão e sem enfeite (ferro enferrujado com runas apagadas no Destino, abóbora podre no Halloween, gota de lama no Toró) | Bola Murcha |

**O Campeão do Mês tem sempre uma insígnia especial** (pedido do dono em 2026-12-04: "é rara, não pode ficar parecida com a do craque da rodada"): no mesmo material do mês, sem o enfeite comum (no Natal, sem gorro). **Sem asas e, por enquanto, sem coroa** (o dono recusou as três coroas: "cara de IA", ver `recusados.md`); a raridade vem do **material** (em dezembro, obsidiana com veios de ouro), editando a peça de ouro aprovada para manter o formato; peça sempre objeto real fotografado, com marcas de uso e sem brilho exagerado. Usa a mesma caixa das outras e o mesmo layout travado por dentro. Prompt de dezembro: `docs/cartas/insignias/prompt-campeao-do-mes-natal.md`.

## 4. O que muda a cada evento

- **Formato:** escudo, medalha, runa, floco, emblema; livre, desde que respeite a caixa 0,8417 e a silhueta em 24 px.
- **Material e acabamento:** ferro forjado com runas (Destino), metal molhado com gotas e raio (Toró), cristal com neve (Natal)… sempre fotorrealista, como as lendárias de pacote (referência do dono: a Destino).
- **Enfeite do evento:** um detalhe só, no aro (runas, gotas, flocos). Nada que cubra o medalhão ou a placa.
- **A cor do aro dos destaques:** a cor do evento.

## 5. Como fazer a coleção de um mês (a receita)

1. **Prompt do Gemini** a partir do modelo (`docs/cartas/insignias/prompt-<evento>.md`; o primeiro é o do Destino): o Gemini faz só a **moldura** (formato, material, aro, marca no topo), com o **medalhão e a placa vazios**. Uma imagem por cor de aro: ouro, cor do evento, roxo e ferro (4 por mês), mais as versões nobres dos prêmios do mês, se houver.
2. **Máscara** (desde 2026-12-05, pedido do dono para não medir a olho): para cada peça aprovada, uma edição na mesma conversa do Gemini pinta só a face do selo de verde #00FF00, a do medalhão de magenta #FF00FF e a da placa de ciano #00FFFF, chapadas (prompt em `docs/cartas/insignias/prompt-toro.md`, seção "Máscara"). Salva como `<peça>-mascara.png`. O script mede as áreas por ela e corrige o deslocamento da edição sozinho.
3. **Peças** salvas pelo dono em `docs/cartas/insignias/<evento>/pecas/` (`ouro.png`, `evento.png`, `roxo.png`, `ferro.png`).
4. **Medir o selo, o medalhão e a placa em cada peça** (com máscara: `scripts/cartas/recortar-insignia-camadas.py <evento> <peça>`, que também separa corpo, halo e flutuantes da folha de peças; sem máscara, o mesmo script com um ponto dentro de cada área, e aí a conferência ampliada é obrigatória). (Método antigo, das peças sem máscara: `scripts/cartas/medir-insignia.py`; histórico no `decisoes.md`.) **Recorte todas as peças do mês numa caixa igual, centrada no medalhão** (mesma proporção, medalhão no mesmo lugar): sem isso, o gorro e as diferenças do Gemini deixavam as insígnias de tamanhos e espaçamentos diferentes no arco (dono, 2026-12-04). Na primeira coleção, as medidas "de olho" saíram ~4% para a esquerda e o logo e a rodada ficaram tortos (dono, 2026-12-04). A marca entra com ~60% do diâmetro do selo, em cor que contraste com o metal (escura no ouro e na esmeralda, clara no roxo): pequena e no tom do metal, virava uma mancha.
5. **Recorte e camadas:** o mesmo `recortar-insignia-camadas.py` tira o fundo preto, ajusta à caixa 0,8417 e grava em `public/insignias/<evento>/` (corpo, halo e flutuantes).
6. **Código:** a insígnia é a moldura do mês + o ícone do prêmio + o número da rodada por cima (`components/badge.tsx`). Uma linha por evento em `lib/badge-themes.ts` (`LAYERED_FRAMES` diz quem tem halo e flutuantes), do jeito que `PITCH_SCENES` e `CARD_THEMES` funcionam. Arco: `components/badge-arc.tsx`; estante: `components/badge-tile.tsx`; carta com insígnia: `components/awarded-card.tsx`; painel grande: `components/badge-detail-button.tsx`.
7. **Prévia no celular** antes de commitar: as 10 insígnias do mês lado a lado, a carta com 1, 2 e 3 em skins diferentes (inclusive as que têm enfeite vazando), e o tamanho da mesa tática.

## 6. Regras técnicas (as mesmas da carta)

- Sem `filter`, `mix-blend-mode` nem `backdrop-filter` na insígnia que vai em cima da carta (o iPhone desenha errado). O brilho vem pronto na imagem.
- Animação só com `transform` e `opacity`, e parada com movimento reduzido.
- **O arco na carta** (aprovado pelo dono): todas as insígnias sobre um mesmo círculo, raio de 110% da largura da carta, girando com a curva, com **espaço de segurança de 2%** até a caixa da carta (os enfeites que vazam das skins nunca mudam a distância). **Até 3 insígnias, com halo e flutuantes na carta** (2026-12-05, pedido do dono: "usar todo o potencial da insígnia"): cada insígnia com 23% da largura e 37% entre os centros. **Todo círculo do mesmo tamanho:** na carta, cada insígnia cresce ou encolhe até o halo dela ter 150% da largura padrão (a gota, de halo 180%, encolhe), centrada no centro do halo; sem halo, conta como se tivesse o padrão (`arcFit` em `components/badge-arc.tsx`). (Versões anteriores do arco: `decisoes.md`, 2026-12-05.)
- **Halo e flutuantes só nas conquistas grandes** (2026-12-05): Melhor Jogador, Time do Mês e Campeão do Mês. Destaques e Bola Murcha, só a insígnia (não precisa pedir anel nem flutuantes para eles ao Gemini).
- **Coleção que já existe ganhando camadas** (Destino com Natal, 2026-12-05): o Gemini faz só a folha do anel e das flutuantes, com a peça aprovada anexada como referência (`prompt-destino-natal-camadas.md`); o script recorta com `--so-camadas`, sem mexer na peça nem nas medidas.

## 7. O que o dono já decidiu e recusou

- Decidido em 2026-12-04: insígnias no lugar dos prêmios em forma de carta (planejado para janeiro, no ar desde 2026-12-05); Bola Murcha opcional na carta; uma insígnia por prêmio com o número da rodada; em cima da carta, em arco; formato livre por evento e por tipo; design premium e fotorrealista do Gemini.
- O esboço em código (escudo com runa desenhado em SVG) serviu só para validar lugar e tamanho: **não é o desenho final**.
