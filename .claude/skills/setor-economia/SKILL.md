---
name: setor-economia
description: Setor Economia do jogo do Cancha Club. Use para XP, nível, CanchaCoins e saldo, Loja e preços, promoções como a Black Friday, pacotes de skins (sorteio, faixas, chances, abertura, pacotes da Loja, de boas-vindas e prêmios do mês), skin repetida e cópia extra, Mercado de skins, venda rápida, objetivos do mês, ranking por pontos e Campeão do Mês, e ideias como passe de batalha e objetivos semanais.
---

# Setor: Economia do jogo

Tudo que se ganha, se gasta ou se troca no jogo, e o ranking por pontos. O visual das skins e dos pacotes é do Estúdio de cartas.

## O que ler

- `conhecimento.md`: índice, XP, nível, CanchaCoins, saldo, valores, Loja, ranking por pontos, objetivos e ideias. Leia só o arquivo do assunto:
  - `conhecimento-pacotes.md`: pacotes de skins, cópia extra, prêmios do mês, boas-vindas, pacotes da Loja.
  - `conhecimento-mercado.md`: Mercado e venda rápida.
  - `decisoes.md`: bônus diário, Garra e as mudanças desde 2026-11-30.
- Código: `lib/progression.ts`, `lib/ranking-points.ts`, `lib/packs.ts`, `lib/pack-count.ts`, `lib/market.ts`, `lib/market-listings.ts`, `lib/shop-sale.ts`, `lib/shop-events.ts`, `lib/goals.ts`, `lib/daily-login.ts`, `lib/daily-login-data.ts`, `lib/garra.ts`, `app/loja/`, `app/objetivos/`, `app/_actions/market.ts`, `app/_actions/daily-login.ts`.
- Quem ganha cada prêmio: `setor-rodada/conhecimento-premios.md`. Navegação: `setor-interface`.

## Skills externas deste setor

Carregue quando o pedido pedir: `supabase-postgres-best-practices`. Lista completa e fontes em `skills-lock.json`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`, `conhecimento-pacotes.md` e `conhecimento-mercado.md`: regras em vigor (vieram do `CLAUDE.md` e do `design-system.md` em 2026-11-30; divididos na faxina de 2026-12-06).
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima; no fim, o histórico movido do conhecimento.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- Nada de XP ou moeda é gravado: tudo sai do histórico. Mudar uma regra muda o saldo de todo mundo, então pense no saldo negativo de quem já comprou.
- O servidor calcula e cobra o preço; o app só mostra.
- Leitura que cresce com as rodadas passa por `fetchAllRows`.
- Economia muda com o dono: proponha os números e espere o ok.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
