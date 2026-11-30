---
name: setor-interface
description: Setor Interface do Cancha Club. Use para telas e navegação (barra de baixo, cabeçalho, Home, Placar, slider de novidades, atleta com Estatísticas e Coleção, Eu, Elenco, Rodadas), foto do jogador e recorte na carta, estados vazios e de erro, acessibilidade, mobile, animações de interface e a revisão geral de UI/UX e textos.
---

# Setor: Interface

Como as telas são e se comportam. A base que vale para toda tela (tema, paleta, tipografia, toque de 44 px, vocabulário) fica em `.claude/rules/design-system.md`, que carrega sozinho.

## O que ler

- `conhecimento.md`: telas, navegação e foto do jogador (parte "Do design-system.md") e a revisão de UI/UX (parte "Do CLAUDE.md").
- Skills de apoio: `emil-design-eng`, `mobile-native`, `web-design-guidelines`, `break-ui`, `animate` e as outras de animação, `shadcn`.
- Código: `components/`, `app/_components/`, `components/main-nav.tsx`, `lib/photo-cutout.ts`.

## Skills externas deste setor

Carregue quando o pedido pedir: `emil-design-eng`, `frontend-design`, `web-design-guidelines`, `mobile-native`, `apple-design`, `break-ui`, `prototype`, `pick-ui-library`, `shadcn`, `animate`, `choreograph`, `gestures`, `animation-performance`, `animation-vocabulary`, `find-animation-opportunities`, `improve-animations`, `review-animations`, `remove-animations`, `webapp-testing`. Lista completa e fontes em `skills-lock.json`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: regras e decisões até 2026-11-30, movidas palavra por palavra do `CLAUDE.md` e do `design-system.md`.
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- Mobile-first: confira no tamanho do celular; bug só de iPhone, no WebKit do Playwright.
- UI nova ou mudança visual grande: prévia antes de implementar.
- Sem rolagem lateral; `grid-cols-1` ou `minmax(0, …)` nas grades.
- Textos sem jargão, em pt-BR, com a saída sempre à vista.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
