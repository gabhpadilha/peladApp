---
name: setor-atendimento
description: Setor Atendimento do Cancha Club. Use para o primeiro contato de quem quer contratar (WhatsApp, e-mail, Instagram), roteiro de conversa, criar a pelada e a conta do organizador no /admin, boas-vindas e ajuda ao organizador e aos jogadores, perguntas frequentes e respostas prontas.
---

# Setor: Atendimento

A conversa com quem chega e com quem já usa: do primeiro contato à pelada funcionando. Preço e cobrança são do Financeiro; o painel /admin por dentro, da Engenharia.

## O que ler

- Criar pelada pelo painel: `setor-engenharia/conhecimento-multipelada-comunidade.md`, parágrafo "Várias peladas no mesmo app".
- Botão de contato e mensagem pronta: `setor-marketing/conhecimento.md`, parágrafo "Página de apresentação" (`NEXT_PUBLIC_WHATSAPP`).
- Contas, senha gerada e permissões: `CLAUDE.md` (Supabase, Permissões) e `setor-engenharia/conhecimento-supabase.md`.
- Roteiro e perguntas frequentes: ainda não existem (fase 5 do design).

## Skills externas deste setor

Carregue quando o pedido pedir: `onboarding`. Lista completa e fontes em `skills-lock.json`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- Tom do guia de marca: claro, sem jargão, profissional.
- Nunca prometer função que não existe nem prazo que o dono não deu.
- Senha gerada aparece uma vez: entregue pela mensagem pronta do Elenco ou do `/admin`.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Este setor ainda não tem `conhecimento.md` (nasce com o roteiro e as perguntas frequentes, fase 5); se a decisão muda algo de outro setor, corrija lá também.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
