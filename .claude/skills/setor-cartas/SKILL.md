---
name: setor-cartas
description: Setor Estúdio de cartas do Cancha Club. Use para criar, redesenhar ou ajustar o visual de qualquer carta (skins da Loja e de pacote, cartas especiais e de prêmio, Time do Mês, Campeão do Mês, eventos como Halloween, Toró, Natal e Destino), raridade das skins, verso da carta, capa do pacote, vídeos 3D do Blender da noite de premiação e dos pacotes, prompts e peças do Gemini, flutuantes e animação de raios ou gotas, lançamentos de skins do mês, ou quando uma carta aparecer errada no celular.
---

# Setor: Estúdio de cartas

O visual das cartas e dos pacotes e o calendário de lançamentos de skins. As regras de jogo dos prêmios (quem ganha) são do setor Rodada; preço, chances e posse das skins são da Economia do jogo.

## O que ler

- **Sempre:** `receitas.md` (fluxo de uma carta nova, camadas, regras do iPhone, armadilhas, o que o dono aprovou e recusou).
- **Insígnias de prêmio:** `fabrica-de-insignias.md` (identidade, cores, receita de cada mês; projeto em `docs/superpowers/specs/2026-12-04-insignias-design.md`).
- **Carta ou skin específica:** procure o nome no `conhecimento.md` (ex.: `grep -n "Maré-Rei" conhecimento.md`).
- **Raridade:** `conhecimento.md`, seção "Raridade das skins de pacote".
- **Evento futuro ou carta nova:** `docs/calendario-eventos.md` (fica onde está; leia e atualize).
- Código: `components/cancha-card.tsx` (`ROUPAS`, `skinRoupa`, `awardRoupa`), `types/card-skin.ts` (`CARD_SKINS`), `lib/card-themes.ts`, `lib/shop-events.ts`. Artes em `public/cartas/` e `docs/cartas/`; scripts em `scripts/cartas/`, `scripts/blender/` e `docs/superpowers/specs/2026-10-28-cartas-assets/prototipos/`.

## Subagente deste setor

`montagem-cartas` (`.claude/agents/montagem-cartas.md`): chame para o trabalho pesado e isolado do setor; ele devolve o resultado e a Direção decide com o dono e registra aqui.

## Skills externas deste setor

Carregue quando o pedido pedir: `blender-pro-workflow`, `blender-animation`, `blender-rendering`, `blender-materials`, `blender-lighting`. Todas as animações e renders 3D (palcos da noite de premiação, abertura de pacote, efeitos das cartas) são feitos no Blender, decisão do dono do app em 2026-11-30; scripts em `scripts/blender/`. As regras do iPhone e de camadas deste setor vencem a skill. Lista completa e fontes em `skills-lock.json`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: regras e decisões até 2026-11-30, movidas palavra por palavra do `CLAUDE.md` e do `design-system.md`.
- `receitas.md`: como fazer uma carta (antes era a skill `cartas-cancha`).
- `fabrica-de-insignias.md`: o design system das insígnias de prêmio (rascunho até janeiro de 2027).
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- Formato sempre retangular 5:7 arredondado; as informações da carta nunca mudam.
- Na carta: sem `filter`, `mix-blend-mode` e `backdrop-filter`; animação só com `transform` e `opacity`.
- Render e flutuantes vêm de arte do Gemini do dono; linha desenhada em código parece desenho.
- Prévia no celular (e vídeo, se anima) antes de commitar.
- Nada de marca, logo, nome ou traje de obra existente: só alusões.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
