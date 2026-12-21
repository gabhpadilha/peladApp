# Decisões · Interface

A mais nova em cima. Formato: `### 2026-12-21 · Arcade: "chances" e "série" no lugar de "vidas" e "run"
A troca de nomes do minigame também vale nas telas do app: cartão do modo, Como funciona, objetivo da semana, balão do cabeçalho e slide da Home. Os detalhes estão em `setor-minigame/decisoes.md`.

### 2026-12-21 · Página do Cancha Arcade redesenhada
O dono pediu para usar as skills de design, front-end e UI/UX "para criar uma página bonita ali na parte do arcade, para deixar mais bem acabado". A prévia no celular, com dados fictícios, foi aprovada ("Está aprovado").
- **Topo:** linha "Minigame de pênalti e falta" em lima, título "Cancha Arcade" grande e uma frase de chamada.
- **Cartão de cada modo** (`run-card.tsx`): a capa do jogo ocupa o cartão todo, com degradê de baixo para cima. Mostra o nome do modo grande, uma frase do modo, as 3 vidas no canto, as runs que valem hoje em 3 tracinhos lima, o recorde com troféu e o botão grande, que afunda ao tocar. Sem runs que valem, o botão fica escuro e diz "Treino livre (sem prêmio)".
- **Objetivo da semana** (`week-goal.tsx`): 5 quadradinhos, um por dia, com ✓ nos jogados. As moedas de hoje ficam num bloco dourado próprio, com o número grande e a barra até o teto do dia.
- **Ranking** (`arcade-ranking.tsx`, client): seletor Pênalti/Falta. O 1º lugar fica em destaque dourado com coroa e o título ("Rei do Pênalti"). O 2º e o 3º têm selo de prata e bronze, nas cores das cartas. O logado aparece em lima com "(você)". Sem ninguém na semana, aparece a coroa vazia.
- **Como funciona** (`how-it-works.tsx`): 3 blocos (vidas, dificuldade, runs por dia) e a lista "Quanto vale cada run", que abre ao tocar, com as faixas de `ARCADE_COIN_BANDS`.
- **Ao abrir:** os blocos entram em cascata (tw-animate-css, até 300 ms). Tudo fica em `arcade-view.tsx`.

### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-20 · Nome "Cancha Arcade", botão com nome no cabeçalho e slide na Home
O dono temia que um ícone "Jogar" confundisse com a partida real ("ele tá entrando num app de futebol real, não de minigame... queria essa opção bem identificada"). Aprovado: o minigame se chama **Cancha Arcade** ("já deixa bem indicado o que é"). No cabeçalho, botão pequeno com ícone de gol com bola **e a palavra "Arcade" escrita**, nunca "Jogar"; bolinha enquanto houver runs no dia; balão uma vez só na primeira vez ("Novo: Cancha Arcade, um minigame de pênalti e falta..."). Na página: título "Cancha Arcade", linha "Minigame de pênalti e falta", botões "Começar run de pênalti" e "Começar run de falta". **Slide no `NewsSlider` da Home** anunciando o Cancha Arcade. O dono: "a ideia do cabeçalho dá pra gente seguir pra ver como é que fica; qualquer coisa depois a gente muda". Prévia no celular antes de implementar.

### 2026-12-20 · Minigame no app: discreto, fora da barra de baixo (direção, falta a prévia)
O dono não quer o minigame em destaque: "a premissa do app é o futebol real... o minigame é só um adicional... queria que ficasse num cantinho, separado, mas que aparecesse pra todo mundo, fácil de identificar". Recusou o botão "Jogar" no meio da barra (ver `recusados.md`). Direção proposta: ícone pequeno de bola no cabeçalho, ao lado do selo de nível, com uma bolinha enquanto houver runs no dia; leva à página do minigame (Run de Pênalti, Run de Falta, objetivo da semana, ranking da pelada; jogo em tela cheia). A barra de baixo não muda. Linha "Jogue o minigame de chute" em "Como ganhar CanchaCoins" na Loja. Prévia no celular antes de implementar, quando o minigame for para o app.

### 2026-12-08 · Loja ainda quebrada no Android: Garra e Meus pacotes com capa em imagem
O dono avisou que a Loja continuava quebrada no Android. Sem erro no servidor (logs da Vercel limpos em /loja); o que sobrava de capa desenhada em CSS na Loja era o cartão da **Garra** (o Pacote Lendário e as 4 miniaturas das faixas, no topo da tela) e **Meus pacotes**, que entraram no mesmo dia em que as capas à venda viraram imagem. Agora toda capa parada da Loja é imagem: `PackCoverImage` (`components/pack-cover-image.tsx`) escolhe `public/pacotes/<mês>-<faixa>.webp` ou as especiais `especial-lendario.webp` e `especial-mes.webp` (exportadas pela mesma bancada, `node scripts/cartas/capas-pacote.mjs 2026-12`); mês sem imagem ainda cai na capa em código. A abertura do pacote segue em código (é animada). Regra: capa de pacote em tela parada é imagem.

### 2026-12-06 · Faxina
- **O quê:** `conhecimento.md` reescrito com o que vale hoje, conferido no código (navegação com 5 itens no celular e Elenco só no computador, slides atuais, Home sem a última rodada, Eu com Minhas skins e `MenuList`, Coleção por mês) e com as regras de render tiradas das decisões; a foto foi para `conhecimento-foto.md`; as decisões de 2026-11-30 a 2026-12-03 e o texto original do `conhecimento.md` foram para `decisoes-arquivo-2026-12.md`, sem apagar nada; as recusas com data, para `recusados.md`.
- Regras confirmadas pelo dono: o fim da rodada é "Revelar os vencedores"; vocabulário insígnia e Minhas skins; novidade vai para os patch notes do mês, e slide novo na Home só com o ok dele.
- **Por quê:** faxina com a skill limpeza-setores, aprovada pelo dono.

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

### 2026-12-05 · "Carta de prêmio" vira "insígnia" (registro feito na faxina)
- **O quê:** o que se ganha jogando (Melhor Jogador, Time do Mês…) passa a se chamar **insígnia** em todo o app; nunca "carta de prêmio" nem "carta especial". Fica na Coleção e até 3 vão no arco em cima da carta. Regra de vocabulário em `.claude/rules/design-system.md`; a decisão e o desenho são do `setor-cartas` (veja o `decisoes.md` de lá).
- **Por quê:** separar bem o que se ganha jogando da skin. A entrada não tinha sido registrada aqui; foi acrescentada na faxina de 2026-12-06.

### 2026-12-04 · Aviso de vencedores da Home vira um palco, sem "pacote"
O cartão "Confira os vencedores" da Home tinha cartas em leque com "?", o texto "8 cartas especiais esperando para serem reveladas" e o botão "Abrir o pacote". O dono: "pacote remete ao que tem na loja, que é o pacote de skin", "8 cartas especiais... remete a como se fosse 8 cartas que eu tenho para abrir e ganhar skin, e daí fica confuso", "abrir o pacote, sem chance". De duas prévias (A, palco; B, pódio), escolheu a A ("achei que a A ficou melhor").
- **Visual:** à direita, um palquinho com a cortina vermelha aberta (`curtain-panel`, a mesma da revelação), holofote balançando (`curtain-beam`) e o troféu dourado no centro; fundo vermelho-cortina com borda dourada, igual em todo mês (as cores por tema saíram).
- **Textos:** "Rodada N fechada", "Confira os vencedores", "Melhor Jogador, destaques e a zoeira da rodada. Veja quem levou cada prêmio." e o botão **"Revelar os vencedores"** com troféu. O aviso não conta cartas.
- Regra: o caminho dos prêmios da rodada (vencedores) não fala em pacote; pacote é só o de skin. Código: `app/_components/winners-banner.tsx`; o texto do fechar rodada também (`close-match-button.tsx`).

### 2026-12-04 · "Minhas cartas" vira "Minhas skins" (registro feito na faxina)
- **O quê:** em Eu, a seção da carteira se chama **Minhas skins** (`app/eu/_components/my-cards.tsx`; a âncora `#minhas-cartas` ficou). Skin é a customização da carta (pacote, Loja, Mercado); "sua carta" é a do jogador. Regra em `.claude/rules/design-system.md`; o assunto é do `setor-cartas` (veja o `decisoes.md` de lá).
- **Por quê:** pedido do dono do app: "separar bem essas duas coisas". A entrada não tinha sido registrada aqui; foi acrescentada na faxina de 2026-12-06.

### 2026-12-04 · Slider da Home: capa do evento em primeiro, patch notes em segundo
Pedido do dono: "muda o patch notes para o segundo slide e mantenha o primeiro com a capa do evento". Enquanto houver lançamento de pacotes (`packDrop`), ele abre o slider; os patch notes do mês vêm logo depois. Sem lançamento, os patch notes voltam a ser o primeiro.

## Mais antigas

As decisões de 2026-11-30 a 2026-12-03 (Loja nova e as correções da Loja no Android, carteira de Minhas skins, galerias, Coleção por mês, Rodadas enxuta, topo de Eu, listas agrupadas, Natal, slider e Destino) estão em `decisoes-arquivo-2026-12.md`, palavra por palavra. As regras que ainda valem estão resumidas no `conhecimento.md`.
