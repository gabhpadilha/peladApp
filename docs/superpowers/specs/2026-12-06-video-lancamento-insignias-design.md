# Vídeo de lançamento das insígnias

Data: 2026-12-06. Setor: Marca e marketing (`setor-marketing`), com as insígnias do Estúdio de cartas (`setor-cartas`).

## Por que
As insígnias chegaram na versão 3.57 e o patch notes de dezembro explica a novidade. Falta a peça que **vende o desejo**. Nas palavras do dono do app: "vibe meio NBA, vibe meio jogo mesmo, de lançamento de DLC, de jogo, de atualização nova", "meu Deus, olha essa atualização nova, que coisa incrível, eu preciso entrar no jogo e ganhar minha insígnia".

## O que o dono decidiu
- **Clima:** trailer de jogo, como lançamento de DLC ou de temporada.
- **Som:** com efeitos sonoros ("fica legal") e uma música de fundo "mais na temática do Doom, uma música mais de suspense". É o primeiro vídeo da marca com som.
- **Ensina:** mostra como se ganha cada insígnia ("sim, deve ensinar").
- **Coleções:** pode mostrar que cada mês traz uma coleção nova ("ok").

## Roteiro (uns 45 s, 9:16, 1080 × 1920)
1. **Teaser (0–5 s):** tela escura, grave pulsando, uma faísca. "Algo novo chega à quadra."
2. **Revelação (5–10 s):** a insígnia do Melhor Jogador surge grande, com halo e brilho; entra **INSÍGNIAS** com impacto.
3. **Como ganhar (10–30 s):** cortes rápidos no ritmo da batida, cada um com a insígnia e uma linha (regras de `AWARD_LABELS`, `types/award.ts`):
   - Melhor Jogador: a maior nota da rodada.
   - Melhor Atacante, Mais Criativo e Melhor Defensor: a maior média de cada estatística da carta.
   - Melhor Goleiro: a maior nota no gol.
   - Gol da Rodada: o golaço, votado pela pelada.
   - Goleador: mais gols confirmados.
   - Bola Murcha: a menor nota, para a zoeira.
   - Time do Mês: os 5 primeiros do ranking do mês.
4. **Clímax (30–36 s):** o Campeão do Mês por último, a mais rara, com mais luz e a música no auge.
5. **Coleções e carta (36–41 s):** a mesma insígnia passa por Halloween, Toró e Natal ("Cada mês, uma coleção nova"); depois três insígnias voam até o arco em cima da carta: "Até 3 na sua carta, à vista de toda a pelada".
6. **Fechamento (41–45 s):** "Entre na rodada. Ganhe a sua." e a logo, impacto final e silêncio.

## Como é feito
- **Imagem:** o kit de vídeo em código (`app/auth/marca/_components/video-kit.tsx`), slug `2026-12-lancamento-insignias`, exportado por `scripts/marca/render-video.mjs` (30 fps). As insígnias são o componente `Badge`/`BadgeTile` com halo e flutuantes, nas coleções que já existem (`public/insignias/`). Cartas com silhueta e jogador inventado, OVR batendo com as estatísticas (guia de marca).
- **Linguagem de trailer:** fundo quase preto, luz como protagonista (feixes, halo, partículas), cortes secos na batida, movimentos de câmera simulados (zoom lento, tremida no impacto), tipografia `font-display` grande. Sem a neve do patch notes. Skills de apoio: `choreograph`, `animate`, `emil-design-eng`.
- **Som (escolha do Claude):** música e efeitos **sintetizados por código** (um script em `scripts/marca/` gera um WAV no tempo exato dos cortes, juntado ao vídeo pelo ffmpeg). Sem custo, sem risco de direitos autorais e sincronizado. Se ficar sintético demais, a troca é por uma trilha gratuita de banco livre, com a licença conferida.
- **Saídas:** o vídeo cheio em `docs/marca/videos/2026-12-lancamento-insignias/` (fora do Git, para o Instagram); o roteiro em `roteiro.md` ali.

## Fora do escopo
- Blender e 3D renderizado (só se o kit não der conta).
- Publicar no Instagram (quem posta é o dono) e colocar o vídeo no app ou na apresentação (decidir depois).
- Qualquer serviço pago.

## Seria um fracasso se
- Parecer um tutorial ou um patch notes (o desejo tem que vir antes da explicação).
- Uma regra no vídeo não bater com o app.
- Citar marcas de terceiros (NBA, Doom, jogos) ou mostrar nomes e dados de jogadores reais.
- O som ficar barato ou estourado, ou não casar com os cortes.

## Fica para quem constrói
Tempos exatos de cada corte, textos finais (norma culta no apoio, punch nos títulos, guia de marca), detalhes de luz e partículas, mix do som.

## Processo
Quadros de prévia de cada cena para o dono aprovar antes de exportar o vídeo inteiro; depois o vídeo com som. Decisão registrada no `decisoes.md` do setor.
