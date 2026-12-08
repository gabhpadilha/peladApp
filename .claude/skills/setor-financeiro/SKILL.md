---
name: setor-financeiro
description: Setor Financeiro do Cancha Club. Use para preço do plano, cobrança das peladas, vencimento e atraso, receita e custos mensais, Pix e conta da empresa, separar o dinheiro pessoal do dono do da empresa, e o controle de cobrança no painel /admin.
---

# Setor: Financeiro

As regras de dinheiro do negócio: preço, cobrança, custos e a separação entre o pessoal e a empresa. Contratar um serviço pago é decidido junto com o setor Serviços e fornecedores.

## O que ler

- `conhecimento.md`: preço, como se cobra hoje, onde ficam os dados e custos (resumo com os apontamentos).
- `decisoes.md`: onde ficam os dados de clientes e cobrança (decidido em 2026-11-30).
- Preço do plano e o botão de contato: `setor-marketing/conhecimento.md`, parágrafo "Página de apresentação" (`PLAN_PRICE`).
- Regra "projeto sem custos": `CLAUDE.md`, "Como trabalhar com o dono do app".

## Skills externas deste setor

Carregue quando o pedido pedir: `pricing`. Genérica e em dólar: adapte ao Brasil (Pix, real) e às decisões do setor. Lista completa e fontes em `skills-lock.json`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: o que vale hoje, com apontamentos (criado em 2026-12-06).
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- **Dados de clientes e de cobrança nunca no repositório** (nem no Git, nem em `docs/`): ficam no banco do app, vistos pelo `/admin`. Este setor guarda só as regras.
- Cobrança e acesso no mesmo lugar: nunca cobrar sem conferir quem tem acesso, nem liberar sem conferir quem pagou.
- Nenhum gasto sem o ok do dono.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
