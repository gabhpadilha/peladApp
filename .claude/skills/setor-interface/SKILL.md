---
name: setor-interface
description: Setor Interface do Cancha Club. Use para telas e navegação (barra de baixo, cabeçalho, Home, Placar, slider de novidades, atleta com Estatísticas e Coleção, Eu, Elenco, Rodadas), foto do jogador e recorte na carta, estados vazios e de erro, acessibilidade, mobile, animações de interface e a revisão geral de UI/UX e textos.
---

# Setor: Interface

Como as telas são e se comportam. A base que vale para toda tela (tema, paleta, tipografia, toque de 44 px, vocabulário) fica em `.claude/rules/design-system.md`, que carrega sozinho.

## O que ler

- `conhecimento.md`: o que vale hoje nas telas (navegação, cabeçalho, Home, Rodadas, atleta, Eu, Elenco), padrões de componente, regras de render no Android e iPhone e pendências.
- `conhecimento-foto.md`: só se o pedido for sobre foto do jogador ou recorte na carta.
- `decisoes.md`: as decisões recentes. O `decisoes-arquivo-2026-12.md` só para saber o porquê de algo antigo.
- Skills de apoio: `emil-design-eng`, `mobile-native`, `web-design-guidelines`, `break-ui`, `animate` e as outras de animação, `shadcn`.
- Código: `components/`, `app/_components/`, `components/main-nav.tsx`, `lib/photo-cutout.ts`.

## Skills externas deste setor

Carregue quando o pedido pedir: `emil-design-eng`, `frontend-design`, `web-design-guidelines`, `mobile-native`, `apple-design`, `break-ui`, `prototype`, `pick-ui-library`, `shadcn`, `animate`, `choreograph`, `gestures`, `animation-performance`, `animation-vocabulary`, `find-animation-opportunities`, `improve-animations`, `review-animations`, `remove-animations`, `webapp-testing`. Fontes: `skills-lock.json` para as instaladas com `npx skills add`; as outras (`emil-design-eng`, `mobile-native`, `apple-design`, `break-ui`, `prototype`, `pick-ui-library` e as de animação) estão só na própria pasta em `.claude/skills/`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: o que vale hoje (reescrito na faxina de 2026-12-06, conferido no código).
- `conhecimento-foto.md`: foto do jogador e recorte na carta.
- `decisoes.md`: decisões recentes, a mais nova em cima.
- `decisoes-arquivo-2026-12.md`: decisões de 2026-11-30 a 2026-12-03 e o texto original do `conhecimento.md`, palavra por palavra (só consulta).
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
