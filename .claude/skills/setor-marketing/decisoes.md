# Decisões · Marca e marketing

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-06 · Trailer das insígnias: visual refeito com "ar de premium", sem som no arquivo
Pedido do dono, depois de ver a 1ª versão: "não curti muitas animações", "aquela bola branca não parece uma bola de luz", "o fundo da insígnia do melhor jogador tem listra mais perto da outra", "não fique com esse ar de um monte de imagem recortada e colada". Ofereci o Blender; ele achou "muito custo para só um vídeo" e pediu para refazer em código, "algo bonito".
- **Tudo é luz e atmosfera em camadas** (`app/auth/marca/_videos/2026-12-lancamento-insignias.tsx`): névoa viva (ruído fractal do SVG, `Fog`), poeira desfocada em três profundidades (`Bokeh`), cone de luz de cima com névoa dentro e borda macia (`Spotlight`; o desfoque fica fora do recorte, senão a borda sai dura), poça de luz no chão, granulação de filme e vinheta (`FilmFinish`).
- **Abertura:** esfera de energia (núcleo, halo em camadas, reflexo de lente horizontal, pulso) que acende a névoa em volta e vira um clarão macio (`Bloom`), no lugar da bola branca.
- **Campeão do Mês:** raios desenhados um a um no SVG, com o mesmo ângulo entre eles, desfocados e girando devagar (`GodRays`), no lugar do `repeating-conic-gradient`, que saía com espaçamento torto.
- **Insígnias:** flutuação 3D sutil, reflexo no chão, entrada "acendendo" (do desfoque e do brilho estourado, `LightIn`) e um brilho que passa acendendo a própria peça (uma cópia com `brightness` que aparece e some; a faixa branca com `mix-blend-overlay` virava um retângulo cinza).
- **Títulos** revelados por máscara de borda macia (`Wipe`) e com metal correndo nas letras (`MetalText`); fusões suaves entre os planos, sem tremida nem clarão branco.
- **Carta:** as três insígnias descem até o lugar exato de cada uma no arco cheio (medido no navegador: esquerda, meio e direita), com um anel de luz no encaixe; quando a última pousa, a carta com o arco cheio assume no mesmo lugar.
- **Som:** o vídeo sai sem som; a música entra no Instagram (biblioteca de músicas do próprio app) ou por uma trilha gratuita com licença conferida. A trilha feita por código continua em `scripts/marca/audio/`, mas o dono achou que ainda tinha "cara de IA".

### 2026-12-06 · Trailer de lançamento das insígnias, o primeiro vídeo com som
Pedido do dono: um vídeo de lançamento com "vibe meio NBA, vibe meio jogo mesmo, de lançamento de DLC", que dê vontade de "entrar no jogo e ganhar minha insígnia"; com efeitos sonoros e música "mais na temática do Doom, uma música mais de suspense"; que ensine como se ganha cada insígnia; e que mostre que cada mês traz uma coleção nova. Design em `docs/superpowers/specs/2026-12-06-video-lancamento-insignias-design.md` ("pode seguir, não precisa me perguntar mais nada").
- 45 s, 9:16: teaser no escuro, revelação da insígnia com **INSÍGNIAS**, "Como ganhar" em 7 cortes no ritmo da batida (regras de `AWARD_LABELS`), Campeão do Mês dourado como clímax, coleções (Halloween, Toró, Natal), três insígnias voando até o arco da carta e "Entre na rodada. Ganhe a sua.".
- Linguagem de trailer no kit: componente novo `Shot` (plano com corte seco, sem logo; `video-kit.tsx`), clarão, tremida de câmera, feixe de luz, raios e faíscas, títulos que batem (`Slam`). Fundo quase preto, sem neve.
- **Trilha atual: a orquestral épica, com as notas ligadas.** A versão suave (câmara: harpa, piano, flauta) foi testada e o dono voltou atrás: "gostei da versão anterior mais épica, só queria um ajuste fino, as transições entre notas estão muito bruscas". Ajuste: acordes com vozes próximas e notas em comum, que continuam soando de um acorde para o outro; cordas, metais, trompas e coral em legato (cada nota invade 0,35 s a seguinte, `flush_notes`); cordas de ataque lento (String Ensemble 2); ostinato quase ligado e com acento leve; metais entram crescendo. 2ª rodada ("ainda está muito brusca"): as notas se cruzam por 0,8 s, ataque mais leve nas notas longas (força × 0,78, volume compensado no CC 7), celli seguram a nota em vez de repetir colcheias (os contrabaixos pulsam em semínimas, de leve) e mais reverberação (sala maior).
- **Trilha orquestral composta por código** (`scripts/marca/audio/lancamento-insignias.py`): as notas são escritas em MIDI nos tempos dos cortes e tocadas com o banco gratuito FluidR3_GM (licença MIT; `fluidsynth` + `fluid-soundfont-gm`): cordas, ostinato de celli e contrabaixos, metais, trompas, tímpanos e coral, em ré menor, com ré maior no Campeão do Mês. **Só música de fundo, sem efeitos sonoros**: o dono recusou também os impactos orquestrais marcando os cortes (taikos, trombone de zoeira, brilhos de harpa e glockenspiel, grave de impacto): "ficou mau feito esses efeitos sonoros, acho que só uma música de fundo, uma orquestra ficaria melhor". Sem custo e sem direitos de terceiros. Os tempos ficam em `CUES` no vídeo e no script (mudou um, mude o outro); o ffmpeg junta o WAV ao vídeo.
- **Recusado na 1ª versão** (dono: "não gostei da batida, queria algo mais orquestra, e os efeitos sonoros estão irritantes, essa batida seca e aguda não está boa"): batida eletrônica sintetizada, caixa, chimbal, brilho metálico e cliques. Regra: trilha de trailer da marca é orquestral, e os impactos são taiko, tímpano e metais, nunca estalo agudo.

### 2026-12-07 · Apresentação: "Prêmio vira insígnia"
O título da seção 2 da página de apresentação dizia "Prêmio vira carta de colecionador"; virou "Prêmio vira insígnia" (vocabulário de 2026-12-05). As três cartas de exemplo da seção ainda são as cartas de prêmio antigas do Toró (`ShowcaseCard`): trocar por insígnias é mudança visual e fica para quando o dono pedir.

### 2026-12-06 · Faxina
- **O quê:** `conhecimento.md` atualizado e conferido no código (apresentação com 7 seções e insígnias, patch notes em 2º no slider durante lançamento, manifesto separado); a produção de posts e o kit de vídeo saíram do `guia-de-marca.md` para `producao.md`; o vocabulário do guia trocou "carta de prêmio" por insígnia e ganhou Minhas skins e "Revelar os vencedores"; as recusas com data foram para `recusados.md`; as proibições ficam só no guia (seção 9).
- Regra confirmada pelo dono: novidade vai para os patch notes do mês; slide novo na Home só com o ok dele.
- **Por quê:** faxina com a skill limpeza-setores, aprovada pelo dono.

### 2026-12-06 · Patch notes de dezembro com as insígnias
Pedido do dono: "atualiza o vídeo de patch notes" e, depois de ver, "se você corrigir o texto, já pode colocar na página principal do site lá e no slider". Cena nova **7 · Insígnias** (as três insígnias aparecem e sobem para o arco em cima da carta, com "Coloque até 3 em cima da sua carta" e "Elas aparecem no Início, no Placar e na mesa"), "Insígnias" no resumo e nos destaques, "Minhas skins" e "Premiação nova" no "Também chegou", versões 3.29 a 3.58 e 1:30. Na página `/novidades`, seção "Insígnias". Lição: num `Scene`, o bloco de altura fixa precisa de `shrink-0`, senão encolhe e o texto de baixo sobe por cima da carta (aconteceu na 1ª versão).

### 2026-12-05 · "Carta de prêmio" vira "insígnia" no material de fora (registro feito na faxina)
O que se ganha jogando passa a se chamar **insígnia** (nunca "carta de prêmio" nem "carta especial"), e a carteira de Eu se chama **Minhas skins** (desde 2026-12-04). A decisão e o desenho são do `setor-cartas` (veja o `decisoes.md` de lá); aqui mudou o vocabulário do guia (seção 2) e os nomes da seção 6. Faltava o registro; acrescentado na faxina de 2026-12-06.

### 2026-12-04 · Vídeo "Como funciona" para organizadores
Pedido do dono: "material de apresentação para clientes, vídeo explicando como funciona detalhadamente, um passo a passo de todas as funções". Escolhas dele: para o organizador, celular em pé, completo (~2:30). Roteiro de 12 cenas aprovado ("aprovado, pode animar"): `docs/marca/videos/2026-12-como-funciona/roteiro.md`. Feito no kit de vídeo (`app/auth/marca/_videos/2026-12-como-funciona.tsx`, slug `2026-12-como-funciona`), na cor da marca e sem clima de mês (vale o ano todo), cartas com silhueta e jogadores inventados com o OVR batendo. Exportado em 1080 × 1920, 30 fps, 2:30 (o `.mp4` fica fora do Git, como os patch notes). Lição: em cena com muito conteúdo, os blocos de altura fixa precisam de `shrink-0`, senão a coluna os encolhe e o texto de baixo passa por cima; o primeiro quadro das prévias (`--stills`) pode sair vazio, mas o vídeo inteiro sai certo.

### 2026-12-04 · O patch notes do mês na página de apresentação
Pedido do dono: "coloca o vídeo de dezembro na página de apresentação também". Seção nova **7 · Sempre tem novidade** ("Todo mês, coisa nova"), antes do plano, com o cartão do vídeo do último patch notes (capa, título, evento, duração e os destaques; abre no modal). Lê `LATEST_PATCH_NOTES`, então troca sozinha quando entrar o mês seguinte. O vídeo manifesto continua no topo.

### 2026-12-04 · Patch notes de dezembro e o kit de vídeo
Roteiro aprovado pelo dono ("pode seguir com essa lista, tá ótima"): bônus diário, Garra, evento Destino, votação rápida, 40 CC por rodada, notificações e "também chegou" (Loja nova, Minhas cartas, OVR no Placar, nova rodada, clima de Natal). Ficaram de fora o society e o campo (assunto de organizador) e a página de apresentação (de quem é de fora). Pedido seguinte: "coloca o patch notes no slider da home"; o slide do patch notes voltou a ser o **primeiro** do slider, à frente do lançamento de pacotes e do bônus diário. (Depois, no mesmo dia, o dono pediu a capa do lançamento em primeiro e o patch notes em segundo: veja `setor-interface/decisoes.md`, 2026-12-04. É assim no código.)
- Vídeo de 1:20, no formato do guia (centralizado, logo em cima, áreas livres do story, serve de reels), no lima da marca e com neve no fundo (clima de Natal; em novembro foi chuva).
- **Kit de vídeo** (`app/auth/marca/_components/video-kit.tsx`: `VideoStage`, `Scene`, `Reveal`, `Hide`, `Sequence`, `Tween`, `PhoneScale`), vídeos em `app/auth/marca/_videos/` e a rota `/auth/marca/video/<slug>` (só em desenvolvimento). Animações pela Web Animations API com tempo absoluto; o exportador `scripts/marca/render-video.mjs` pausa tudo e fotografa cada quadro no tempo exato (30 fps, 1080 × 1920, uns 4 min para 80 s). **Abra o servidor por `localhost`, não `127.0.0.1`**: o Next bloqueia o JavaScript de desenvolvimento por outro endereço e os quadros saem vazios.
- Versão do site (720 × 1280) e capa (540 × 960) em `public/patch-notes/2026-12.*`; o vídeo cheio fica em `docs/marca/videos/` (fora do Git, pesado).
- `lib/patch-notes.ts` ganhou o mês e os visuais `bonus`, `garra` e `moedas`; o conjunto de skins de cada mês fica em `SETS` (`patch-notes-content.tsx`).

### 2026-12-01 · Sem iniciais nas cartas dos posts
O dono não gostou da "letra desbotada" (as iniciais) no lugar da foto das cartas de exemplo. Opção nova `noPhoto` na `CanchaCard`: silhueta nos posts que explicam o app e vazio nos de prêmios e skins (escolha dele: "a combinação sugerida"). Post do Natal refeito com vazio; o primeiro carrossel, com silhueta. Junto, o medalhão do prêmio na carta ficou redondo (saía levemente oval).

### 2026-12-01 · Natal é clima, não evento
O dono: "gostaria de não tratar o Natal como um evento do jogo, pois o evento atual é o Destino; algo mais no sentido de o Natal chegou no Cancha Club". Em material de fora e no app, "evento" é só o da Loja e dos pacotes (Destino em dezembro); o Natal aparece como clima do mês ("Dezembro no Cancha Club · O Natal chegou"). Post do Natal e slide da Home ajustados.

### 2026-12-01 · Textos de anúncio na norma culta
O dono não gostou dos textos de apoio do carrossel do Destino: "concordância meio informal demais para um anúncio, a estruturação das frases está soando amadora". Regra nova no guia (seção 2): títulos curtos podem ter punch, mas textos de apoio, legendas e botões seguem a norma culta, com imperativo formal, escritos com a skill `copywriting`. Carrossel e legenda refeitos.

### 2026-12-01 · Lançamento do Destino: carrossel e cor do evento
Primeiro post na cor do evento (verde-esmeralda; `tone` no kit de slides). Carrossel de 7 slides em `docs/marca/posts/2026-12-destino/`: capa, lendárias, épicas, raras e comuns, como ganhar, "Passou, não volta" e fechamento. Lição: num post, as lendárias aparecem só com o design (`ShowcaseCard`), porque as molduras delas ficam por cima do nome.

### 2026-11-30 · Kit de slides em código
Pedido do dono: templates para os próximos carrosséis saírem sempre iguais. Feito o kit (`app/auth/marca/`, rota só de desenvolvimento) e o exportador (`scripts/marca/render.mjs`, Playwright, 2160 × 2700). Teste: o primeiro carrossel refeito no kit (`docs/marca/posts/2026-11-primeiro-carrossel/render/`). No teste, a entrelinha 0,95 ainda deixava o til de "DÃO" encostar no "OS": o guia passou para 1,05. Como usar: guia, seção "Produção".

### 2026-11-30 · Carrossel no formato centralizado do primeiro post
O dono mandou o primeiro carrossel que postou (9 slides, guardado em `docs/marca/posts/2026-11-primeiro-carrossel/`) e escolheu **adotar o formato centralizado dele como padrão**, no lugar do alinhado à esquerda da prévia do guia: logo no centro em cima, tudo centralizado, brilho verde suave no fundo, botões em pílula contornada, sem contador nem endereço nos slides do meio. Motivo: é o que o público já viu, e trocar quebraria a consistência. Junto, entraram no guia as lições do post: entrelinha 0,95 em título com acento (o til de "DÃO" encostou no "OS"), conferir acentos que vêm das telas ("NÍVEL"), os nomes dos prêmios iguais aos das cartas e o preço sem "a partir de".

### 2026-11-30 · Guia de marca aprovado como esqueleto
O dono aprovou a prévia do guia de marca (https://claude.ai/artifact/RHpTUFj1QzDSybUdjahf2s): "tá bem montado o esqueleto; a partir disso dá pra gente ir crescendo, buscando novas referências, mas sempre mantendo esse esqueleto principal". Virou `guia-de-marca.md`. Referência nova entra em `referencias.md` e só muda o guia com o ok dele.

### 2026-11-30 · O padrão é o que faz ser premium
O dono quer que qualquer peça (post, carta, tela, vídeo) seja reconhecida como Cancha Club: mesmas fontes, mesma forma de montar imagem, mesma voz, sempre. Referências em `referencias.md` ("padrão NBA"). O primeiro entregável do setor é o guia de marca (fase 2 do design dos setores), com templates de carrossel e story feitos em código, e o primeiro carrossel postado refeito no padrão.

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O que foi decidido até hoje está em `conhecimento.md`.
