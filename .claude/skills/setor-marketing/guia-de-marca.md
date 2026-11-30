# Guia de marca do Cancha Club

Aprovado pelo dono do app em 2026-11-30 como o esqueleto da marca: daqui em diante entram referências novas, mas sempre dentro deste padrão. Prévia visual: https://claude.ai/artifact/RHpTUFj1QzDSybUdjahf2s

Todo material que pessoas de fora vão ver (post, story, reels, vídeo, página) segue este guia. Mudou alguma regra? Registre em `decisoes.md` e corrija aqui.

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

**Vocabulário fixo (o mesmo do app):** nota (nunca "avaliação" em texto de fora), carta (nunca "cartinha"), rodada, organizador, skin, pacote, CanchaCoins (CC). O nome é sempre **Cancha Club**, com espaço; nunca "Cancha Clube", "CanchaClub" em texto corrido nem "PeladApp".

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
| Título | Barlow Condensed ExtraBold, caixa alta, entrelinha 0,88 | 140 px, até 3 linhas |
| Número grande | Barlow Condensed ExtraBold, em lima | à vontade, um por slide |
| Rótulo | Geist SemiBold, caixa alta, espaçamento 0,18 em, em lima | 30 px |
| Texto | Geist Regular | 39 px, até 3 linhas |

Nunca outra fonte, nunca título em minúscula.

## 6. Carrossel

- **1080 × 1350**, margem de **72 px** nos quatro lados.
- **Fixos em todo slide:** em cima, o logo horizontal à esquerda e o contador ("2/6") à direita; embaixo, `canchaclub.com.br`.
- **5 a 7 slides:** capa, de 3 a 5 de conteúdo, fechamento.
- **Tipos de slide:**
  - **Capa:** rótulo + título grande embaixo, sem carta; "Arraste →" no rodapé.
  - **Conteúdo com carta:** rótulo numerado ("1 · Sua carta"), título em cima, a carta real do app no meio.
  - **Conteúdo com número:** rótulo, número gigante em lima, título e no máximo 3 linhas de texto.
  - **Fechamento:** fundo lima, marca escura, chamada única ("Quer na sua pelada?"), o preço discreto ("R$ 59,90 por mês por pelada, não por jogador"), "Link na bio" e `@canchaclub`.

## 7. Story e reels

- **1080 × 1920**, a mesma grade, com **220 px livres em cima e 280 px embaixo** (o Instagram cobre com o nome, a barra de resposta e os botões).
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

- Templates em código em `scripts/marca/` (próximo passo), com os componentes reais do app (a carta de verdade), renderizados como os vídeos dos patch notes e do manifesto.
- Posts publicados e imagens em `docs/marca/posts/AAAA-MM-DD-<tema>/`.
