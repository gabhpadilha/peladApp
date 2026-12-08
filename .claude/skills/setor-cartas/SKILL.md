---
name: setor-cartas
description: Setor Estúdio de cartas do Cancha Club. Use para criar, redesenhar ou ajustar o visual de qualquer carta (skins de pacote e da Loja, insígnias de prêmio, prêmios antigos em forma de carta, eventos como Halloween, Toró, Natal e Destino), raridade das skins, verso da carta, capa do pacote, vídeos 3D do Blender da noite de premiação e dos pacotes, prompts e peças do Gemini, flutuantes e animação de raios ou gotas, lançamentos de skins do mês, ou quando uma carta aparecer errada no celular.
---

# Setor: Estúdio de cartas

O visual das cartas e dos pacotes e o calendário de lançamentos de skins. As regras de jogo dos prêmios (quem ganha) são do setor Rodada; preço, chances e posse das skins são da Economia do jogo.

## O que ler

- **Sempre:** `receitas.md` (fluxo de uma carta nova, camadas, regras do iPhone, armadilhas) e `recusados.md`.
- **Índice do conhecimento:** `conhecimento.md` aponta o arquivo de cada assunto.
- **A carta em si** (formato, estatísticas, patentes, neon, tamanho, vitrine): `conhecimento-carta.md`.
- **Skin específica:** procure o nome em `conhecimento-skins.md` (ex.: `grep -n "Maré-Rei" conhecimento-skins.md`).
- **Raridade, verso, capa do pacote:** `conhecimento-pacotes.md`.
- **Insígnias de prêmio:** `fabrica-de-insignias.md` (identidade, cores, receita de cada mês; projeto em `docs/superpowers/specs/2026-12-04-insignias-design.md`). Prêmios antigos em forma de carta e story: `conhecimento-premios.md`.
- **Evento futuro ou carta nova:** `docs/calendario-eventos.md` (fica onde está; leia e atualize).
- Código das cartas: `components/cancha-card.tsx` (`ROUPAS`, `skinRoupa`, `awardRoupa`), `components/card-grid.tsx` (`UniformCard`, `TRIM_FIX`), `components/card-back.tsx`, `components/card-viewer.tsx`, `components/showcase-card.tsx`, `types/card-skin.ts` (`CARD_SKINS`), `lib/card-themes.ts`, `lib/shop-events.ts`, `lib/story-canvas.ts`.
- Código das insígnias: `lib/badge-themes.ts` (`LAYERED_FRAMES`, `BADGE_ASPECT`), `components/badge.tsx`, `badge-arc.tsx` (`MAX_ARC_BADGES`, `arcFit`), `badge-tile.tsx`, `awarded-card.tsx`, `badge-detail-button.tsx`; peças em `public/insignias/<evento>/`.
- Código dos pacotes: `components/pack-cover.tsx` (`PackCover`, `PACK_PATTERNS`), `pack-cover-christmas.tsx`, `special-pack-cover.tsx`, `app/loja/_components/shop-pack-cover.tsx` (`COVER_IMAGE_MONTHS`), `app/_components/pack-drop-slide.tsx` (`PACK_DROPS`).
- Artes em `public/cartas/` e `docs/cartas/`; scripts em `scripts/cartas/` (`montar-epica.py`, `recortar-flutuantes.py`, `recortar-insignia-camadas.py`, `capas-pacote.mjs`…), `scripts/blender/` e `docs/superpowers/specs/2026-10-28-cartas-assets/prototipos/`.

## Subagente deste setor

`montagem-cartas` (`.claude/agents/montagem-cartas.md`): chame para o trabalho pesado e isolado do setor; ele devolve o resultado e a Direção decide com o dono e registra aqui.

## Skills externas deste setor

Carregue quando o pedido pedir: `blender-pro-workflow`, `blender-animation`, `blender-rendering`, `blender-materials`, `blender-lighting`. Todas as animações e renders 3D (palcos da noite de premiação, abertura de pacote, efeitos das cartas) são feitos no Blender, decisão do dono do app em 2026-11-30; scripts em `scripts/blender/`. As regras do iPhone e de camadas deste setor vencem a skill. Lista completa e fontes em `skills-lock.json`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: índice do conhecimento (dividido na faxina de 2026-12-06) e regras gerais.
- `conhecimento-carta.md`, `conhecimento-skins.md`, `conhecimento-pacotes.md`, `conhecimento-premios.md`: o conhecimento por assunto.
- `legado-fut.md`: o desenho antigo estilo FUT, em um parágrafo.
- `receitas.md`: como fazer uma carta (antes era a skill `cartas-cancha`, apagada).
- `fabrica-de-insignias.md`: o design system das insígnias de prêmio (no ar desde 2026-12-05).
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima; no fim, o histórico movido do conhecimento.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- Formato sempre retangular 5:7 arredondado; as informações da carta nunca mudam.
- Na carta: sem `filter`, `mix-blend-mode` e `backdrop-filter`; animação só com `transform` e `opacity`.
- Render e flutuantes vêm de arte do Gemini do dono; linha desenhada em código parece desenho.
- Prévia no celular (e vídeo, se anima) antes de commitar.
- Vocabulário: skin (Eu → Minhas skins), insígnia (nunca "carta especial" nem "carta de prêmio"); o fim da rodada é "Revelar os vencedores".
- Nada de marca, logo, nome ou traje de obra existente: só alusões.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo de um `conhecimento-*.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
