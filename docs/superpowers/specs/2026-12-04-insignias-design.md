# Insígnias no lugar das cartas de prêmio (rascunho para janeiro de 2027)

Data: 2026-12-04. Ideia do dono do app, em conversa com a Direção. **Rascunho com as decisões do dono fechadas; falta a prévia.** Entra no patch notes de janeiro (ele prefere mudanças grandes na virada do mês); em dezembro tudo fica como está.

Setores: Estúdio de cartas (desenho), Rodada (prêmios e revelação), Interface (Coleção, carta, Eu), Engenharia (banco), Marketing (patch notes de janeiro).

## Por que

Hoje há duas coisas com cara de carta e o jogador confunde: a **skin** (customização da carta dele, vem de pacote) e a **carta de prêmio** (o que ele ganha jogando, com o desenho do evento do mês). "Ganhei o Melhor Jogador de Natal: então tenho a skin de Natal?" Não, mas parece. E todo mês é preciso desenhar cartas de prêmio inteiras por evento, além das skins.

A troca de nomes de 2026-12-04 (carta de prêmio, Minhas skins, "Ver a premiação") ajuda, mas não resolve: as duas continuam sendo cartas.

## A ideia

**O prêmio deixa de ser uma carta e vira uma insígnia.**

| Coisa | O que é | Como se ganha | Onde aparece |
|---|---|---|---|
| **Sua carta** | O jogador, com o OVR atual | Todo jogador tem | Mesa tática, Home, Eu, rankings |
| **Skin** | O visual da sua carta | Pacotes, Loja, Mercado | Veste a sua carta em todo o app |
| **Insígnia** | O registro de um prêmio: tipo, mês e rodada | Jogando (as mesmas regras dos prêmios de hoje) | Na Coleção e, se o jogador quiser, **em cima da sua carta** |

- Uma insígnia para cada tipo de prêmio: Melhor Jogador, Gol da Rodada, Goleador da Rodada, Melhor Atacante, Mais Criativo, Melhor Defensor, Melhor Goleiro, Bola Murcha, Time do Mês e Campeão do Mês.
- **O desenho do evento do mês entra na insígnia**, não numa carta: as runas e a esmeralda no Destino, as gotas no Toró, a neve no Natal.
- **Dentro da insígnia, o número da rodada** (R14) ou o mês, nos prêmios do mês.
- O jogador **ativa até 5 insígnias** na carta dele, sem mexer na skin: "esse cara já foi Melhor Jogador da rodada 14".
- **A Coleção vira uma estante de insígnias**, no lugar da galeria de cartas.

### Por que é mais simples de produzir

Hoje: um desenho de carta inteira por tipo de prêmio e por evento. Proposta: **a forma e o ícone de cada insígnia são fixos** (desenhados uma vez) e **o mês muda só o acabamento** (aro, cor e um enfeite do evento). Uma arte por mês, no lugar de várias cartas.

## Como cada parte muda

1. **Desenho da insígnia.** Medalha/escudo pequeno e legível em 24 px, com o ícone do prêmio no centro, o aro com o acabamento do mês e o número da rodada. Os prêmios do mês (Time do Mês, Campeão do Mês) num formato maior ou mais nobre, para pesar mais.
2. **A carta com insígnias.** Uma faixa de insígnias na carta (proposta: na lateral, abaixo do nome, ou numa fileira sobre a faixa das estatísticas). Na carta pequena (mesa, rankings) caberiam até 3 legíveis; as 5 aparecem na carta grande (visualizador).
3. **Ativar insígnias.** Em Eu, ao lado de Minhas skins: "Minhas insígnias", escolher até 5 e a ordem.
4. **Coleção (estante).** Grade de insígnias por mês (o agrupamento por mês que já existe), contador por tipo, tocar abre o detalhe: rodada, data, a nota ou os votos que deram o prêmio, compartilhar.
5. **Premiação (revelação).** No lugar das cartas surgindo, a insígnia sendo "cunhada" e entrando na carta do jogador. O Melhor Jogador mantém a entrada especial, agora com a carta dele (com a skin) recebendo a insígnia.
6. **Story e feed da Comunidade.** A carta do jogador com a insígnia nova em destaque (no lugar da carta de prêmio).
7. **Banco.** Os prêmios já guardam tipo, tema do mês e rodada (`awards`), que é o que a insígnia precisa. Entra uma tabela pequena com as insígnias ativas de cada jogador (até 5, com a ordem). O OVR e as estatísticas congelados do dia continuam guardados (servem ao detalhe).
8. **Patch notes de janeiro.** A mudança é o assunto principal do mês.

## Decisões do dono (2026-12-04)

1. **Bola Murcha: opcional.** A insígnia fica salva na estante e o jogador só a coloca na carta se quiser ("tem que ver a reação das pessoas; o cara pode não querer mais participar"). Na premiação ele continua aparecendo como Bola Murcha, com a bolinha murcha ao lado.
2. **Carta pequena:** as insígnias diminuem junto com a carta (proporção), sem limite menor.
3. **Prêmio repetido:** uma insígnia por prêmio ganho. Cada mês tem o seu desenho, e o que diferencia as da mesma rodada do mês é o número da rodada, pequeno, dentro dela ("R1", "R14").
4. **Cartas de prêmio que já existem:** decidir depois da prévia; se o desenho novo ficar bom, a galeria antiga é reimaginada como insígnias.
5. **Lugar: em cima da carta, como as estrelas sobre o escudo de um time** ("esse time foi campeão 5 vezes, então tem 5 estrelas"), com um **espaço de segurança fixo** entre as insígnias e a carta (proporcional à largura dela), para os enfeites que vazam das skins nunca mudarem a distância. **Em arco** (escolha do dono: "remeteu bem a escudo de futebol"), construído sobre um mesmo círculo: raio de 75% da largura da carta, 15° entre vizinhas, insígnias com 17% da largura e girando com o arco. A distância entre vizinhas é sempre a mesma e a curva é igual com 1, 3 ou 5; a insígnia do meio fica sempre no mesmo lugar. A faixa do arco tem altura fixa (32% da largura) e o espaço de segurança até a carta, 12%.
6. **Formato livre:** não precisa ser um padrão. Pode mudar a cada evento e também por tipo de prêmio. O desenho final é premium e fotorrealista, do Gemini (prompt do Destino em `docs/cartas/insignias/prompt-destino.md`): o Gemini faz a moldura e o código põe o ícone e o número da rodada.

## Próximos passos

1. Prévia (dezembro): as insígnias de cada prêmio no acabamento do Destino, e a carta com 1, 3 e 5 insígnias em cima, em skins diferentes e no tamanho pequeno da mesa.
2. Decidir o que fazer com as cartas de prêmio que já existem.
3. Com o ok: banco, telas, revelação e patch notes, prontos para virar em 1º de janeiro.
