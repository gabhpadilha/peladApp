# Insígnias no lugar das cartas de prêmio (rascunho para janeiro de 2027)

Data: 2026-12-04. Ideia do dono do app, em conversa com a Direção. **Rascunho: nada é feito antes de ele fechar as decisões abaixo.** Entra no patch notes de janeiro (ele prefere mudanças grandes na virada do mês); em dezembro tudo fica como está.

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

## Decisões do dono

1. **Bola Murcha:** a insígnia de zoeira pode ser ativada? Opções: (a) só se o jogador quiser; (b) fica obrigatória na carta até a rodada seguinte (zoeira garantida); (c) não vira insígnia ativável, só fica na estante.
2. **Quantas aparecem na carta pequena** (mesa, rankings): 5 sempre, ou até 3 na pequena e 5 na grande?
3. **Insígnias repetidas:** quem ganha o Melhor Jogador 3 vezes tem 3 insígnias (uma por rodada, cada uma com o número) ou uma só com um contador (×3)?
4. **As cartas de prêmio que já existem** (outubro a dezembro): viram insígnias (com o acabamento do evento da época), ou ficam como cartas de colecionador numa seção à parte da estante?
5. **Lugar da faixa de insígnias na carta:** lateral, abaixo do nome, ou sobre as estatísticas (ver a prévia).
6. **Formato:** medalha redonda, escudo ou distintivo (ver a prévia).

## Próximos passos

1. O dono fecha as decisões acima.
2. Prévia (dezembro): 3 formatos de insígnia com 2 acabamentos (Destino e um neutro) e a carta com 3 e 5 insígnias em 2 skins diferentes, no tamanho do celular.
3. Com o ok: banco, telas, revelação e patch notes, prontos para virar em 1º de janeiro.
