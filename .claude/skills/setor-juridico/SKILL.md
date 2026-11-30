---
name: setor-juridico
description: Setor Jurídico do Cancha Club. Use para Termos de Uso, Política de Privacidade, versão e aceite dos termos, LGPD, pedido de exclusão de conta, dados pessoais, CNPJ e formalização da empresa, registro da marca no INPI, contrato com as peladas, termos de cobrança e a revisão com a advogada.
---

# Setor: Jurídico

O que protege o dono e os jogadores: termos, privacidade e a formalização da empresa. Não substitui a advogada; prepara o material e as perguntas para ela.

## O que ler

- `conhecimento.md`: termos e privacidade, exclusão de conta.
- Código: `lib/terms.ts` (`TERMS_VERSION`, `CONTACT_EMAIL`), `app/termos/`, `app/privacidade/`, `app/aceitar-termos/`, `app/_components/legal-page.tsx`.

## Skills externas deste setor

Carregue quando o pedido pedir: `legal-risk-assessment`. Ela ajuda a levantar e classificar riscos; não substitui a advogada. Lista completa e fontes em `skills-lock.json`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: regras e decisões até 2026-11-30, movidas palavra por palavra do `CLAUDE.md` e do `design-system.md`.
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- Os textos foram gerados por IA: **revisar com a advogada** antes de divulgar para peladas de fora.
- Mudou o texto dos termos de forma relevante: suba a `TERMS_VERSION` (todos aceitam de novo).
- Nunca pôr CPF ou dado pessoal do dono nas páginas.
- Diga quando um assunto precisa de advogada ou contador; não dê a decisão como certa.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
