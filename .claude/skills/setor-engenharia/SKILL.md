---
name: setor-engenharia
description: Setor Engenharia do Cancha Club. Use para Supabase (clients, login por usuário, sessão, schema, RLS, migrations, advisors, scripts de teste, consultas ao banco), segurança, desempenho e auditorias, várias peladas no mesmo app e o painel /admin, Comunidade entre peladas, notificações push, PWA e service worker, recorte de fundo da foto (Hugging Face, remove.bg, MODNet, onnxruntime), editar e desativar jogador e deploy.
---

# Setor: Engenharia

O que está por baixo: banco, segurança, desempenho e infraestrutura do código. Escolher e contratar serviços é do setor Serviços e fornecedores.

## O que ler

- `conhecimento-supabase.md`: clients, chave secreta, login, sessão, schema, regras do banco, advisors, testes PGlite, auditoria e performance.
- `conhecimento-multipelada-comunidade.md`: várias peladas, painel `/admin` e Comunidade.
- `conhecimento-recorte-push-pwa.md`: PWA, recorte de fundo da foto e notificações push.
- Leia só o que o pedido pede; `conhecimento.md` é o índice dos três.
- Relatório de auditoria: `docs/auditoria-seguranca-performance-2026-11-12.md`. Pesquisa de recorte: `docs/pesquisa-recorte-gratuito.md`.
- Código: `lib/supabase/`, `lib/session.ts`, `lib/fetch-all.ts`, `proxy.ts`, `next.config.ts`, `supabase/migrations/`, `supabase/tests/`.

## Subagente deste setor

`auditoria-engenharia` (`.claude/agents/auditoria-engenharia.md`): chame para o trabalho pesado e isolado do setor; ele devolve o resultado e a Direção decide com o dono e registra aqui.

## Skills externas deste setor

Carregue quando o pedido pedir: `supabase`, `supabase-postgres-best-practices`, `security-and-hardening`, `webapp-testing`, `vercel-react-best-practices`. Lista completa e fontes em `skills-lock.json`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: índice; as regras e decisões até 2026-11-30 (movidas do `CLAUDE.md`) estão em `conhecimento-supabase.md`, `conhecimento-multipelada-comunidade.md` e `conhecimento-recorte-push-pwa.md` (divididos em 2026-12-06).
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- Banco de produção (migration, Storage, dados): dry-run e o ok do dono antes de aplicar. Sessão na nuvem: regra única no `CLAUDE.md` ("Sessão na nuvem").
- Nunca imprimir nem pedir chaves; a chave secreta só no servidor, depois de checar quem chama (regra em `.claude/rules/rules-global.md`).
- Toda migration nova: `npm run db:types` (à mão só sem o CLI, avisando o dono) e teste em PGlite quando mexe em RLS.
- Leitura que pode passar de 1000 linhas: `fetchAllRows` com ordem estável.
- Nunca rodar nada no projeto `vitrine-guaratuba`.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
