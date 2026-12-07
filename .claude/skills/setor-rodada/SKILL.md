---
name: setor-rodada
description: Setor Rodada do Cancha Club. Use para tudo da partida: criar rodada, sorteio dos times (Draft), mesa tática, tela de notas e votação rápida, votação de 3 estatísticas, gols informados e confirmados, organizador confirmando gols, lista da rodada, jogou fora da posição, fechar rodada e mínimo de envios, punição de quem não vota, média aparada, nota e OVR da rodada, OVR da carta e janela de 5 rodadas, prêmios da rodada (quem ganha), revelação dos vencedores e Sua rodada.
---

# Setor: Rodada

A rodada do começo ao fim e as contas de nota e OVR. O visual das insígnias é do Estúdio de cartas; XP, moedas, pacotes e ranking por pontos são da Economia do jogo.

## O que ler

- `conhecimento.md`: índice e a rodada (criar, corrigir, excluir, fechar, lista de rodadas, Draft, próximos passos). Leia só o arquivo do assunto:
  - `conhecimento-notas.md`: mesa tática, tela de notas, 3 estatísticas, votação rápida, punição de quem não vota.
  - `conhecimento-ovr.md`: OVR da carta e da rodada, média aparada, janela de 5 rodadas, jogou fora da posição.
  - `conhecimento-gols.md`: gols com as notas, confirmação, artilharia, roteiro de gols.
  - `conhecimento-premios.md`: quem ganha cada prêmio, desempate, insígnia congelada e premiação.
- Código: `lib/ovr.ts`, `lib/card-stats.ts`, `lib/rating-stats.ts`, `lib/round-rules.ts`, `lib/round-position.ts`, `lib/draft.ts`, `lib/teams.ts`, `lib/match-format.ts`, `lib/formation.ts`, `lib/goal-rules.ts`, `lib/match-goals.ts`, `lib/quick-rating.ts`, `lib/award-bonus.ts`, `lib/card-themes.ts`, `types/award.ts`, `app/rodadas/` (premiação em `app/rodadas/[matchId]/vencedores/`), `app/avaliar/`. Banco: `close_match`, `compute_match_awards`, `counted_evaluations`, `update_match_roster`, `member_badges`.
- XP, CanchaCoins e pontos do ranking (`lib/progression.ts`, `lib/ranking-points.ts`): `setor-economia`.

## Skills externas deste setor

Carregue quando o pedido pedir: `blender-pro-workflow`, `blender-animation`, `blender-rendering`, `supabase-postgres-best-practices`. As do Blender servem aos vídeos da noite de premiação (`scripts/blender/`); o banco usa a de Postgres. Lista completa e fontes em `skills-lock.json`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md` e `conhecimento-{notas,ovr,gols,premios}.md`: regras em vigor (vieram do `CLAUDE.md` e do `design-system.md` em 2026-11-30; divididos na faxina de 2026-12-06).
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima; no fim, o histórico movido do conhecimento.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- A conta do banco e a do app espelham uma à outra (`lib/ovr.ts` e `compute_match_awards`): mudou uma, mude a outra.
- Regra nova vale a partir de uma data de corte; o passado não muda (cartas e prêmios já distribuídos ficam).
- Notas são anônimas: nenhuma tela mostra quem deu qual nota.
- Mudou regra no banco: migration com teste em PGlite (`supabase/tests/`).

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
