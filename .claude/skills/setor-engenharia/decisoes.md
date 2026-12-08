# Decisões · Engenharia

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-06 · Faxina
- `conhecimento.md` dividido em `conhecimento-supabase.md`, `conhecimento-multipelada-comunidade.md` e `conhecimento-recorte-push-pwa.md` (o antigo virou índice). Corrigidos: chave secreta (vale a regra do `rules-global.md`, não "só em Server Actions"), lista de advisors trocada pela regra, pendências já feitas (termos, e-mail de contato), caminho do `boot.mjs` e como rodar os testes PGlite; remove.bg e índices extras marcados como "não conferido".
- Vieram do `CLAUDE.md`: padrões de performance de 2026-10-22 (no `conhecimento-supabase.md`) e o histórico das versões do Next (abaixo).
- Decisões do dono de hoje: migration em sessão na nuvem pela API de gerenciamento só com o ok dele, depois de mostrar o SQL e o dry-run (regra única no `CLAUDE.md`, "Sessão na nuvem"); tipos com `npm run db:types`, à mão só sem o CLI e avisando.
- Motivo: faxina com a skill limpeza-setores, aprovada pelo dono.

### 2026-12-05 · Tabela `member_badges` e `set_active_badges`
- **O quê:** migration `20261205120000_member_badges.sql`: as insígnias que cada jogador pôs na carta (até 3, `slot` 1 a 3, um prêmio só uma vez). Leitura por quem é da pelada; escrita só pela função `set_active_badges(target_member, award_ids)`, que confere que a carta é do logado, ativo, e que os prêmios são dele, e troca tudo de uma vez. `getLeague` lê junto (`Player.badges`); sem a tabela ou com erro, as cartas ficam sem arco. Teste no PGlite: `supabase/tests/member-badges/member-badges.mjs` (14/14). Tipos à mão em `types/database.ts`.
- **Por quê:** parte 2 das insígnias (spec `docs/superpowers/specs/2026-12-04-insignias-design.md`), pedida pelo dono do app em 2026-12-05.

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O que foi decidido até hoje está em `conhecimento.md`.

### Histórico movido do conhecimento (2026-12-06)
- **Versões do Next (do `CLAUDE.md`, Tech Stack):** versão fixa, sem `^`: a 16.4.0 tinha falhas críticas de segurança, atualizada em 2026-10-28; a 16.4.3 tinha 7 falhas moderadas de cache e imagem, atualizada para a 16.4.6 em 2026-11-28.
- **Comunidade, antes do "sempre ligada":** Antes: cada jogador ligava o próprio perfil em Eu (`group_members.public_profile_at`, `set_public_profile`); "Publicar no feed" só na Coleção, nas cartas da rodada mais recente, só o dono da carta.
- **Texto antigo das pendências de multi-pelada:** "Faltam: `/termos` e `/privacidade` (texto de IA, revisar com advogada; falta o e-mail de contato), Aplicar migration em produção da sessão na nuvem: pela API de gerenciamento (`api.supabase.com/v1/projects/<ref>/database/query`), porque o `db push` não conecta." (as páginas e o e-mail existem; a regra da nuvem foi para o `CLAUDE.md` com o ok do dono.)
- **Clients, texto antigo:** - **Clients:** `lib/supabase/server.ts` (Server Components/Actions/Route Handlers, um por requisição), `lib/supabase/client.ts` (browser), `lib/supabase/proxy.ts` (renova a sessão; chamado pelo `proxy.ts` da raiz) e `lib/supabase/admin.ts` (chave secreta `SUPABASE_SECRET_KEY`, **ignora RLS**: só em Server Actions depois de checar quem chama; hoje `createPlayer`, `editPlayer`, `resetMemberPassword`, `setMemberActive` e as fotos `uploadPlayerPhoto`/`removePlayerPhoto`, que aceitam o próprio jogador ou o dono; e a Loja, `buyCardSkin`/`equipCardSkin`, só para a própria conta). O bucket `player-photos` não tem policy de escrita: só a chave secreta grava.
- **Advisors, lista antiga de funções:** - **Advisors** (`npx supabase db advisors --linked`): os avisos `*_security_definer_function_executable` das funções `security definer` (`create_group`, `join_group`, `get_invite` (também `anon`, para a tela de cadastro), `get_group_scores`, `get_match_submissions`, `get_member_submissions`, `is_group_member`, `is_group_organizer`, `set_member_role`, `set_member_active`, `is_group_owner`, `close_match`, `set_round_position`, `report_goals`, `confirm_goals`, `unlock_ratings`, `get_group_goals`, `ratings_open`) são **intencionais** (cada uma confere o membro por dentro). Ative "leaked password protection" se o plano permitir. Qualquer outro aviso novo precisa ser tratado. Função de trigger nova: revogue `execute` de `public, anon, authenticated`.
- **Auditoria, índices:** "Migration `20261115120000_extra_indexes.sql` pronta, não aplicada (conferido em 2026-11-12; só índices, sem mudança de comportamento)."
- **remove.bg:** "o remove.bg anunciou que a partir de 1º/12/2026 a remoção de fundo passa para a Leonardo.Ai; se o plano gratuito acabar, o app segue no MODNet sem erro, mas o recorte piora."
