# Decisões · Marca e marketing

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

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
