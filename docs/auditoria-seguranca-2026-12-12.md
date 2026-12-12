# Revisão de segurança (2026-12-12)

Pedido do dono do app: revisão em 20 itens, primeiro só leitura; depois, "se for pelo bem do app, pode aplicar, só não quero que tenha alterações em nenhuma função, visual, etc".
Feita sobre a `main` na versão 3.60.0: código, as 66 migrations, todo o histórico do Git (802 commits), `npm audit` e os cabeçalhos reais de produção (`www.canchaclub.com.br`, pela conexão da Vercel). O conector do Supabase não conectou: o que depende do painel está em "Para conferir".

## Mapa
- Next.js 16.4.6 (App Router, Server Actions, `proxy.ts`), React 19.3, Zod 4, na Vercel (projeto `pelad-app`).
- Supabase Postgres (29 tabelas) e Storage (bucket público `player-photos`).
- Login: Supabase Auth, usuário vira e-mail técnico `@peladapp.invalid`; sem cadastro público (só o Administrador cria contas, senha gerada `pelada-NNNN-xxx`). Sessão em cookies do `@supabase/ssr`, renovada no `proxy.ts`.
- Entradas: 44 arquivos de Server Actions e 2 Route Handlers (`/auth/confirm`, `/carreira`). Serviços chamados pelo servidor: Hugging Face, remove.bg, Web Push.

## Resultado por item
| # | Item | Status |
|---|---|---|
| 1 | HTTPS forçado | OK (308 para https, HSTS 2 anos; sem `includeSubDomains`/`preload`) |
| 2 | CORS | Problema baixo: `Access-Control-Allow-Origin: *` que a Vercel põe nas páginas em cache (só HTML público; Server Actions conferem a origem) |
| 3 | Hash de senha | OK (o app nunca guarda senha; Supabase Auth usa bcrypt) |
| 4 | Cookies de sessão | **Corrigido**: eram `httpOnly: false` (padrão do `@supabase/ssr`) |
| 5 | Secrets | OK (nenhuma chave no código nem nos 802 commits; o valor do `.env.example` é placeholder) |
| 6 | Permissão no servidor | OK (toda action confere login/papel; chave secreta sempre filtrada pelo grupo da sessão; `profiles` só aceita update de `full_name`) |
| 7 | Expiração e invalidação | Problema baixo: `getClaims()` valida o JWT localmente, então um token roubado vale até expirar depois de sair/trocar senha |
| 8 | RLS | OK no código (29/29 tabelas, nada `using (true)`, 77 funções `security definer` sem `anon`); conferir o Security Advisor |
| 9 | Rate limit | **Problema alto**: nenhum limite no app; o limite por IP do Supabase vê o IP da Vercel. Senha gerada tem ~50 milhões de combinações e o usuário vem do apelido. Recorte de foto e lembrete por push sem limite |
| 10 | Validação de entrada | OK (Zod ou checagem explícita em toda action com entrada; `next` por `getSafeRedirectPath`) |
| 11 | SQL parametrizado | OK (client do Supabase; sem SQL dinâmico nas migrations) |
| 12 | XSS | OK (sem `dangerouslySetInnerHTML`/`eval`; React escapa; nomes no story vão para o canvas como texto) |
| 13 | CSRF | OK (Server Actions só POST com checagem de origem; cookies `SameSite=Lax`) |
| 14 | Security headers | **Corrigido em parte**: faltava CSP; os demais já existiam |
| 15 | Upload | OK (tipo e 3 MB no servidor, reprocessado com `sharp`; bucket com limite de 2 MB e tipos) |
| 16 | Mensagens de erro | OK (texto pronto ao usuário, detalhe só no `console.error`) |
| 17 | Criptografia | Em trânsito OK; em repouso é do Supabase (não visível daqui). Foto original fica em bucket público |
| 18 | Dependências | Produção: 0 avisos. Desenvolvimento: **corrigido** (11 → 0). Next 16.5.1 disponível |
| 19 | Backups | Não verificado: nada no repositório; conferir no painel |
| 20 | Monitoramento | Problema médio: só `console.error` nos logs da Vercel; Firewall no padrão |

## Aplicado em 2026-12-12 (sem mudar função nem visual)
1. **Cookies da sessão com `HttpOnly` e `Secure`** (`SESSION_COOKIE_OPTIONS` em `lib/supabase/env.ts`, passado ao `server.ts` e ao `proxy.ts`). O client do navegador não é usado no app; a sessão de quem está logado continua valendo e passa a sair protegida na próxima renovação. Conferido chamando o gravador de cookies do `@supabase/ssr`: `httpOnly: true, secure: true`, mesma duração.
2. **`Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'`** em todas as rotas, sem tocar em script, estilo nem imagem. O `sw.js` segue com o CSP próprio. Conferido num servidor de produção local.
3. **`npm audit fix`** só em pacotes de desenvolvimento (56, nenhum de produção): 11 avisos → 0.

## Aplicado em 2026-12-12, segunda parte (pedido do dono: "Pode fazer")
4. **Limite de senhas erradas** (`lib/rate-limit.ts`, `app/entrar/_actions/sign-in.ts`): 10 por usuário e 60 por IP em 15 min (folgado para a pelada no mesmo Wi-Fi); login certo zera o do usuário. Bloqueado = a mesma mensagem de hoje ("Muitas tentativas. Espere um minuto e tente de novo."). Usuário e IP vão para o banco só como hash (HMAC com a chave secreta).
5. **Limite no recorte de foto**: 30 por conta a cada 24 h (`segment-photo.ts`); sem vaga, o aparelho recorta sozinho (plano B que já existia).
6. **Lembrete "Falta sua nota"**: 1 por rodada a cada 10 min (`remind-missing-raters.ts`).
7. **Senha gerada mais longa**: `pelada-4827-kxm-tpz` (~600 bilhões de combinações; antes ~50 milhões). As senhas atuais seguem valendo.
8. **Push só para os serviços dos navegadores** (FCM, Mozilla, Apple, Windows) ao ativar notificação; quem já ativou segue recebendo.
9. **CSP completo em modo de teste** (`Content-Security-Policy-Report-Only`, só em produção): não bloqueia nada; os avisos vão para `/auth/csp-report` e aparecem no log da Vercel como `csp-report`. Sem nonce de propósito (nonce é incompatível com o Partial Prerendering). No teste local, o único aviso foi um `eval` testado na tela de login (provavelmente o Zod checando se pode usá-lo, com plano B); revisar os avisos de produção antes de ligar a regra de verdade.
- Banco: migration `20261212120000_rate_limits.sql` (tabela `rate_limit_events` e funções `rate_limit_count/record/clear/take`, só para a chave secreta). Teste: `supabase/tests/rate-limits/rate-limits.mjs` (16/16 no PGlite). Tipos à mão em `types/database.ts`. **Sem a migration aplicada, os limites simplesmente não valem** (o código deixa passar e só registra no log): nada quebra. **Aplicada em produção em 2026-12-12** (API do Supabase, com o ok do dono; registrada no histórico).

## Pendente (decidir com o dono)
- **Alto:** backups. Supabase → Database → Backups: ver se há backup diário; no plano grátis, fazer `pg_dump` semanal para fora e testar a restauração num projeto vazio.
- **Médio:** alertas (Supabase → Logs → Auth, Vercel → Observability); regra de Firewall em `/entrar`; ligar o CSP de verdade depois de ler os avisos.
- **Baixo:** HSTS com `includeSubDomains`; foto original privada (mexe em todas as telas, não recomendado agora); atualizar Next para 16.5.x com teste.

## Para conferir no painel do Supabase
- Advisors → Security Advisor sem alertas.
- Authentication → Sessions: tempo do JWT e limite de sessão; Authentication → Policies/Providers: proteção de senha vazada.
- Database → Backups: frequência e retenção.
