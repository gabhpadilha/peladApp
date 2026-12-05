# Decisões · Engenharia

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-05 · Tabela `member_badges` e `set_active_badges`
- **O quê:** migration `20261205120000_member_badges.sql`: as insígnias que cada jogador pôs na carta (até 3, `slot` 1 a 3, um prêmio só uma vez). Leitura por quem é da pelada; escrita só pela função `set_active_badges(target_member, award_ids)`, que confere que a carta é do logado, ativo, e que os prêmios são dele, e troca tudo de uma vez. `getLeague` lê junto (`Player.badges`); sem a tabela ou com erro, as cartas ficam sem arco. Teste no PGlite: `supabase/tests/member-badges/member-badges.mjs` (14/14). Tipos à mão em `types/database.ts`.
- **Por quê:** parte 2 das insígnias (spec `docs/superpowers/specs/2026-12-04-insignias-design.md`), pedida pelo dono do app em 2026-12-05.

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O que foi decidido até hoje está em `conhecimento.md`.
