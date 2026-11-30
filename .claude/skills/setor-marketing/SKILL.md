---
name: setor-marketing
description: Setor Marca e marketing do Cancha Club. Use para marca e logo (Quadra vazada), guia de marca e padrão visual, Instagram (posts, carrossel, story, reels, legendas), vídeos como o manifesto e os patch notes, página de apresentação (/apresentacao), tom de voz, slogans e qualquer material que pessoas de fora vão ver.
---

# Setor: Marca e marketing

Como o Cancha Club se apresenta para fora e o padrão que todo material segue. Entrega o material pronto, não só conselho.

## O que ler

- `conhecimento.md`: marca e logo, nome, apresentação e vídeo manifesto, patch notes.
- `referencias.md`: as referências de marca do dono ("padrão NBA").
- **`guia-de-marca.md`: leia sempre antes de produzir qualquer material** (voz, logo, cores, fontes, grade do carrossel e do story, pilares, proibições). Imagens e vídeos de posts vão para `docs/marca/`; templates para `scripts/marca/`.
- **Posts do Instagram:** sempre pelo kit de slides (`app/auth/marca/`, exportados por `scripts/marca/render.mjs`); passo a passo no guia, seção "Produção".
- Código: `components/brand-logo.tsx`, `app/apresentacao/`, `lib/patch-notes.ts`, `public/apresentacao/`, `public/patch-notes/`.

## Subagente deste setor

`pesquisa-marketing` (`.claude/agents/pesquisa-marketing.md`): chame para o trabalho pesado e isolado do setor; ele devolve o resultado e a Direção decide com o dono e registra aqui.

## Skills externas deste setor

Carregue quando o pedido pedir: `copywriting`, `content-strategy`, `social`. Elas são genéricas e em inglês: o `guia-de-marca.md` sempre vence (voz, vocabulário, proibições), e o texto final sai em pt-BR. Lista completa e fontes em `skills-lock.json`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: regras e decisões até 2026-11-30, movidas palavra por palavra do `CLAUDE.md` e do `design-system.md`.
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `guia-de-marca.md`: o padrão da marca, aprovado em 2026-11-30.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- **Padrão acima de tudo:** mesmas fontes, mesma grade, mesma voz em todo material. O dono reconhece premium pela consistência.
- Nunca citar marcas de terceiros (EA, FIFA, nem "WhatsApp" no texto dos vídeos), nunca nomes nem dados de amigos ou jogadores reais.
- Cartas em material de fora: dados fictícios coerentes (OVR batendo com as estatísticas).
- Prévia antes de publicar; quem posta é o dono.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
