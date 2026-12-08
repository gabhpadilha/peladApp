# Guia de marca do Cancha Club

Aprovado pelo dono do app em 2026-11-30 como o esqueleto da marca: daqui em diante entram referências novas, mas sempre dentro deste padrão. Prévia visual da voz, do logo e das cores: https://claude.ai/artifact/RHpTUFj1QzDSybUdjahf2s (os slides de exemplo dela, alinhados à esquerda, foram trocados pelo formato centralizado; veja a seção 6).

Todo material que pessoas de fora vão ver (post, story, reels, vídeo, página) segue este guia. As proibições (seção 9) valem para todos eles. Mudou alguma regra? Registre em `decisoes.md` e corrija aqui.

## 1. A marca

- **Em uma frase:** "O fantasy da sua pelada."
- **Em um parágrafo:** a pelada de sempre ganha carta, nota, prêmio e ranking. Toda rodada vira um capítulo que fica guardado, e todo mundo tem motivo para não faltar, jogar sério e zoar no grupo.
- **É:** um jogo da pelada real dos amigos. Colecionável, competitivo, com cara de produto grande ("padrão NBA": premium sem precisar explicar o esporte).
- **Não é:** app de gestão de pelada, de lista de presença ou de placar.

## 2. Voz

| Traço | Regra | Assim | Não assim |
|---|---|---|---|
| Direto | Frase curta, verbo na frente, um assunto por slide | Cada rodada dá um pacote. | Com o nosso sistema inovador de recompensas, você poderá receber pacotes! |
| Confiante | Afirma, não pede licença; sem exclamação em toda frase | Sua pelada vira jogo. | Que tal tentar deixar sua pelada mais divertida?? |
| De boleiro | Fala de vestiário, sem gíria forçada nem palavrão | Quem jogou bem, sobe. Quem sumiu, a galera lembra. | Otimize a performance do seu elenco. |

**Registro de anúncio (2026-12-01, pedido do dono):** títulos podem ser curtos e com punch ("Chegou o Destino", "Passou, não volta"), mas os **textos de apoio, legendas e botões seguem a norma culta**: frases completas, concordância certa, sem gíria nem fala de conversa ("tem pacote", "de quem tiver") e imperativo formal ("Arraste", "Acesse", não "Arrasta"). Escreva-os com a skill `copywriting` e passe pelo teste dela antes de entregar.

**Vocabulário fixo (o mesmo do app):** nota (nunca "avaliação" em texto de fora), carta (nunca "cartinha"), rodada, organizador, skin, pacote, CanchaCoins (CC). **Insígnia** (o que se ganha jogando: Melhor Jogador, Time do Mês…; fica na Coleção e até 3 vão em cima da carta; nunca "carta de prêmio" nem "carta especial") é diferente de **skin** (customização da sua carta, vem nos **pacotes de skins** e fica em **Minhas skins**); nunca mostrar pacote junto da premiação, e o fim da rodada é "Revelar os vencedores" (vocabulário trocado em 2026-12-05; regra geral em `.claude/rules/design-system.md`). O nome é sempre **Cancha Club**, com espaço; nunca "Cancha Clube", "CanchaClub" em texto corrido nem "PeladApp".

## 3. Logo

Componentes: `BrandMark` e `BrandLogo` em `components/brand-logo.tsx` (a marca "Quadra vazada"; história e descartados em `conhecimento.md`). Só quatro versões:

1. **Horizontal** (marca + CANCHA CLUB): cabeçalho e rodapé de post.
2. **Empilhada:** capa e fechamento.
3. **Só a marca:** avatar e espaço pequeno.
4. **Invertida** (escura sobre lima): só em fundo lima.

**Nunca:** mudar a cor (só lima no escuro e escuro no lima); esticar, girar, contornar ou pôr sombra; pôr sobre foto sem faixa escura atrás; respiro menor que a largura do "c" da marca.

## 4. Cores

| Nome | Hex | Uso |
|---|---|---|
| Gramado noturno | `#0B130F` | fundo (o mesmo do ícone do app) |
| Giz | `#F2F6F3` | texto |
| Lima | `#B4F24E` | o destaque: **uma coisa por slide** (a palavra que importa, o número ou o botão) |
| Moeda | `#FBBF24` | só CanchaCoins e preço |
| Tinta lima | `#0D1A05` | texto sobre fundo lima |
| Apoio | `#9CA89E` | texto secundário, contador, endereço |

- **Proporção:** 70% fundo, 18% texto e carta, 9% lima, 3% moeda.
- O brilho e o colorido ficam por conta das **cartas**: fundo sóbrio e o craque em destaque.
- **Cor do evento:** nos posts de um evento (Toró, Natal, Destino), a cor do evento entra no lugar do lima, só naquela série. A marca continua lima.

## 5. Fontes

Só duas, sempre: **Barlow Condensed** e **Geist**.

| Papel | Fonte | Tamanho no post de 1080 px |
|---|---|---|
| Título | Barlow Condensed ExtraBold, caixa alta, centralizado | 80 a 100 px (capa e fechamento até 120), até 3 linhas |
| Número grande | Barlow Condensed ExtraBold, em lima | à vontade, um por slide |
| Rótulo | Geist SemiBold, caixa alta, espaçamento largo (0,3 em), em lima | 24 a 28 px |
| Texto | Geist Regular, em cinza apoio, centralizado | 28 a 32 px, até 3 linhas |

- **Entrelinha do título: 1,05.** O til e o circunflexo da Barlow Condensed são altos: no primeiro carrossel, o til de "DÃO" encostou no "OS" de cima, e com 0,95 ainda encostava (testado no kit).
- Nunca outra fonte, nunca título em minúscula.
- Confira os acentos também no que vem das telas do app ("NÍVEL", não "NIVEL").

## 6. Carrossel (formato centralizado, adotado em 2026-11-30)

**Referência visual: o primeiro carrossel postado**, em `docs/marca/posts/2026-11-primeiro-carrossel/`. Todo carrossel novo segue aquela composição.

- **1080 × 1350** (exportar em 2160 × 2700, o dobro, para ficar nítido). Margem lateral de **54 a 72 px**.
- **Tudo centralizado.** Em cima, o **logo horizontal no centro** (~50 px do topo), em todo slide. Sem contador e sem endereço nos slides do meio: o Instagram já mostra as bolinhas.
- **Fundo:** gramado noturno com um **brilho verde suave no centro** (degradê radial de lima bem escuro, que some antes das bordas), igual em todos os slides.
- **Ordem vertical de um slide de conteúdo:** rótulo numerado em lima ("1 · Sua carta") → título com uma palavra em lima → o objeto (carta real, tela do app, lista) → até 3 linhas de texto em cinza.
- **5 a 9 slides:** capa, o problema (opcional), de 3 a 6 de conteúdo, fechamento.
- **Tipos de slide:**
  - **Capa:** marca grande no centro, título-pergunta com uma palavra em lima, a frase da marca em cinza e o botão contornado "Arraste para o lado →".
  - **Problema:** a cena do dia a dia (ex.: a conversa do grupo) e uma frase de virada ("Até agora.").
  - **Conteúdo:** como acima; o objeto é sempre a coisa real do app (carta, tela, insígnias, skins), com nomes inventados.
  - **Fechamento:** marca grande, "Sua pelada vira jogo", uma frase de motivo, `canchaclub.com.br` em lima (fonte de título), o botão contornado "Link na bio" e o preço discreto embaixo: **"Plano de R$ 59,90 por mês para a pelada inteira"** (sem "a partir de" enquanto houver um plano só).
- **Botões:** pílula com contorno lima fino, texto lima, sem preenchimento.
- **Nomes dos prêmios, sempre iguais aos das insígnias no app:** Melhor Jogador, Gol da Rodada, Goleador da Rodada, Bola Murcha, Time do Mês, Campeão do Mês. Nunca um apelido diferente para o mesmo prêmio ("Gol mais bonito", "Artilheiro").
- **Cores de raridade** (comum, rara, épica, lendária) podem aparecer nos nomes das raridades, porque são a cor das cartas.

## 7. Story e reels

- **1080 × 1920**, a mesma composição centralizada do carrossel, com **220 px livres em cima e 280 px embaixo** (o Instagram cobre com o nome, a barra de resposta e os botões).
- Os mesmos tipos de slide do carrossel; o fechamento pode virar figurinha de link.

## 8. Pilares de conteúdo

1. **Como funciona:** um assunto por carrossel (carta, nota, prêmios, pacotes, ranking), para quem nunca viu o app.
2. **Lançamentos:** skin nova, evento do mês, pacote novo; a carta é a estrela.
3. **Noite de premiação:** os prêmios, a revelação, a zoeira da Bola Murcha.
4. **Novidades:** o patch notes do mês, para quem já joga.

## 9. Proibições

- Marca de terceiro: nome de jogo de futebol, de liga, de rede de mensagens; nada de "inspirado em…".
- Nome, foto ou dado de amigo e jogador real. Exemplos sempre inventados, com OVR batendo com as estatísticas.
- Preço chamativo: só no fechamento, discreto.
- Emoji como enfeite de título, degradê roxo, fonte diferente das duas, foto de banco de imagem.
- Mais de uma ideia por slide, ou slide com parágrafo longo.

## Produção

Como montar e exportar posts e vídeos (kit de slides, kit de vídeo, exportadores, legenda): `producao.md`. Todo post e vídeo novo sai dos kits, nunca montado à mão.
