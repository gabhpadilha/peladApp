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

## A Coleção com insígnias (decisão do dono: ativar na Coleção, não em Eu, "para não misturar as coisas")

- **No topo: "Na sua carta".** A carta do jogador com o arco de insígnias ativas e as vagas livres tracejadas (até 5). Cada insígnia ativa tem um botão para tirar da carta.
- **Embaixo: a estante.** As insígnias agrupadas por mês, como a galeria de hoje (os 2 meses mais recentes abertos), com os filtros por tipo de prêmio. A que está na carta aparece marcada.
- **Tocar numa insígnia** abre o painel: a insígnia grande, o prêmio, a rodada e a data, a nota ou os votos que deram o prêmio, **"Colocar na carta"** (ou "Tirar da carta") e "Compartilhar". Com as 5 vagas cheias, o painel pede qual sai.
- **Na Coleção de outro jogador**, só a estante e a carta dele, sem os botões.
- O resumo do topo (total e contagem por prêmio) continua, contando insígnias.

## Mapa de mudanças no app

Levantado no código em 2026-12-04 (18 telas mostram carta de prêmio hoje). **Não muda:** quem ganha cada prêmio (`compute_match_awards`), o XP e as CanchaCoins por prêmio (`lib/progression.ts`), os pontos do ranking do mês (`lib/ranking-points.ts`, `month_ranking_points`), o Time do Mês, o Campeão do Mês, os pacotes do mês e a punição de quem não vota. A insígnia muda **como o prêmio aparece**, não a regra.

### Banco (Engenharia, migration com o ok do dono)

1. Tabela `member_badges` (membro, prêmio, ordem de 1 a 5): as insígnias ativas na carta. Políticas: o jogador lê as de todos da pelada e só mexe nas próprias; no máximo 5; só prêmio que é dele. Função `set_active_badges(prêmios em ordem)`.
2. `awards` continua como está: tipo, tema (que vira o acabamento da insígnia), rodada, data, nota e o OVR congelado (vai para o painel da insígnia).
3. Leituras da carta passam a trazer as insígnias ativas de cada jogador (`getLeague` e a leitura pública da Comunidade, `get_public_awards`).
4. A partir de 1º/01/2027, o tema gravado no prêmio é o do evento (`destino`, o de janeiro…), para cada insígnia sair com o acabamento do mês em que foi ganha.

### Componentes novos

5. `Badge` (a insígnia: moldura do evento + ícone + rodada) e `BadgeArc` (o arco com a geometria aprovada), em `components/`.
6. `lib/badge-themes.ts`: o acabamento de cada evento (molduras em `public/insignias/<evento>/`).
7. A carta (`CanchaCard`/`PlayerCard`) ganha a opção de mostrar o arco de insígnias em cima, com o espaço de segurança.

### Telas

| Tela | Hoje | Com insígnias |
|---|---|---|
| Coleção (`/jogadores/[id]/colecao`) | Galeria de cartas de prêmio | "Na sua carta" + estante de insígnias + painel de ativar (acima) |
| Atleta (`/jogadores/[id]`) e Comunidade (perfil do atleta) | Destaque com a última carta de prêmio | A carta do jogador com o arco; a última insígnia em destaque |
| Premiação (`/rodadas/[id]/vencedores`: zoeira, destaques, Time do Mês, Melhor Jogador, resumo) | Cartas de prêmio entrando | A carta de cada vencedor (com a skin dele) recebendo a insígnia; Bola Murcha com a bolinha murcha ao lado; Melhor Jogador mantém a entrada especial |
| Aviso "Confira os vencedores" (Home) | Leque de cartas de prêmio | Insígnias em leque |
| Resumo da última rodada (Rodadas) | Carta do Melhor Jogador + leque | A carta do Melhor Jogador com a insígnia + as insígnias dos destaques |
| Story (`lib/story-canvas.ts`, compartilhar) | A carta de prêmio | A carta do jogador com a insígnia nova em destaque |
| Feed da Comunidade (`publish_award`, `group_showcase`) | Carta de prêmio publicada | A carta com a insígnia |
| Onde a carta do jogador aparece (mesa tática, Home, Eu, rankings, visualizador) | Só a carta | A carta com o arco, onde couber (ver as decisões abaixo) |
| Slider da Home, `/novidades`, `/apresentacao`, posts | Cartas de prêmio de exemplo | Insígnias de exemplo |
| Textos ("carta de prêmio") | "carta de prêmio" | "insígnia" (em toda a interface, no guia de marca e no `design-system.md`) |

### Ordem de trabalho

1. **Fábrica** (dezembro): as molduras do Destino no Gemini, o recorte e o `Badge` de verdade; prévia aprovada.
2. **Banco e leitura** (sem mudar tela): `member_badges`, as insígnias ativas nas leituras, testes no banco de mentira.
3. **Coleção** (estante, "Na sua carta" e ativar).
4. **A carta com o arco** nas telas escolhidas.
5. **Premiação, story, Comunidade e resumo da rodada.**
6. **Textos, slider, `/novidades`, patch notes de janeiro.**
7. Virada em 1º de janeiro: tudo junto na `main`, com a migration aplicada antes.

### Riscos (para não estragar nada)

- **Altura da carta com o arco:** o arco e o espaço de segurança somam ~44% da largura da carta em cima dela. Na mesa tática e nos rankings isso empurra o layout: precisa de prévia de cada tela.
- **Cartas de prêmio já ganhas** (out. a dez.): enquanto não for decidido, continuam aparecendo como hoje na estante, numa seção "Cartas de colecionador", para ninguém perder nada.
- **Prêmios de outros jogadores no feed e no story** publicados antes da mudança continuam com a carta antiga.
- **iPhone:** a insígnia em cima da carta segue as regras da carta (sem `filter`); conferir no WebKit.
- **Desempenho:** a estante com muitos meses usa o mesmo padrão da galeria (só monta o mês aberto).

## Decisões fechadas em 2026-12-05 (o dono antecipou para dezembro: "já que temos o design do Destino, dá para implementar esse mês")

1. **Em 2 partes.** Parte 1 antes da próxima rodada fechar (a última foi em 26/11, então todo prêmio de dezembro já nasce insígnia): `Badge` de verdade, estante da Coleção e premiação com insígnias. Parte 2 logo depois: ativar até 5 e o arco na carta.
2. **O arco aparece em todo lugar** onde a carta do jogador aparece, inclusive mesa tática e rankings (com as insígnias pequenas; essas telas precisam de espaço em cima da carta).
3. **Quem não escolheu fica sem nenhuma** insígnia na carta; só aparecem as que o jogador ativar.
4. **As 61 cartas de prêmio de outubro e novembro viram insígnias** com acabamento **neutro** (o mesmo escudo de runa, sem gorro e sem neve), na estante e no arco como as novas.

## Plano de implementação

**Parte 1 (sem migration: a insígnia sai de `awards`, que já guarda tipo, tema e rodada)**
1. `components/badge.tsx` (a insígnia com o layout travado) e `lib/badge-themes.ts` (tema do prêmio → conjunto de molduras: `natal` → `destino-natal`; `halloween`, `temporal` e `default` → `neutro`).
2. Molduras neutras: o dono gera no Gemini (editar cada peça aprovada tirando o gorro e a neve); até lá, as antigas usam as de dezembro.
3. Coleção: a estante de insígnias por mês no lugar da galeria de cartas, com o painel de detalhe (prêmio, rodada, data, nota, compartilhar).
4. Premiação: as insígnias no lugar das cartas de prêmio nos passos de zoeira, destaques, Time do Mês e resumo; o Melhor Jogador mantém a entrada, agora com a insígnia.
5. Textos: "carta de prêmio" → "insígnia" na interface, no guia de marca e no `design-system.md`.

**Parte 2 (migration com o ok do dono)**
6. `member_badges` (até 5, com a ordem) e `set_active_badges`; leitura junto com a liga e a Comunidade.
7. Ativar e tirar na Coleção ("Na sua carta" + "Colocar na carta").
8. O arco na carta (`BadgeArc`) em todas as telas, com o espaço reservado na mesa tática e nos rankings.
9. Story, feed da Comunidade, aviso da Home, resumo da rodada, slider, `/novidades`, patch notes.

## Próximos passos

1. O dono gera no Gemini as molduras do Destino (`docs/cartas/insignias/prompt-destino.md`) e fecha as decisões acima.
2. Seguir a "Ordem de trabalho"; a fábrica (receita, identidade, cores) está em `.claude/skills/setor-cartas/fabrica-de-insignias.md`.
3. Com o ok: banco, telas, revelação e patch notes, prontos para virar em 1º de janeiro.
