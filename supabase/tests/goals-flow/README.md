# Teste do fluxo dos gols (banco, sem Docker)

Roda todas as migrations num Postgres em memória (PGlite, com `auth`, `storage` e os papéis do Supabase simulados) e
confere as regras da votação dos gols junto com as notas: informar, confirmar, corrigir, enviar as notas e fechar
(16 verificações; o teste das duas etapas saiu com a migration 20261120120000). Não toca no banco real.

```bash
npm install --no-save @electric-sql/pglite
REPO=$(pwd) node supabase/tests/goals-flow/goals-with-ratings.mjs
```

Mudou uma regra em `report_goals`, `confirm_goals`, `finish_goal_check`, `unlock_ratings` ou `ratings_open`? Rode antes de aplicar
a migration. `boot.mjs` aplica `supabase/migrations/*.sql` em ordem; se uma migration futura usar algo do Supabase que o
`boot.mjs` não simula, acrescente o stub lá. Design em `docs/superpowers/specs/2026-11-04-gols-duas-etapas-design.md`.
