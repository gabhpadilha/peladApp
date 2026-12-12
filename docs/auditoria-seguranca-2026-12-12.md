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

## Pendente (muda função, precisa do banco ou do painel; decidir com o dono)
- **Alto:** limite de tentativas de login por usuário e por IP (tabela no Postgres, mesma mensagem "Muitas tentativas" de hoje); senha gerada mais longa (muda o formato que o Administrador vê).
- **Alto:** backups. Supabase → Database → Backups: ver se há backup diário; no plano grátis, fazer `pg_dump` semanal para fora e testar a restauração num projeto vazio.
- **Médio:** limite diário no recorte de foto e no lembrete por push (tabela); alertas (Supabase → Logs → Auth, Vercel → Observability); regra de Firewall em `/entrar`.
- **Médio:** CSP também para scripts (com nonce no `proxy.ts`), primeiro em Report-Only.
- **Baixo:** aceitar inscrição de push só dos serviços conhecidos (FCM, Mozilla, Apple, Windows); HSTS com `includeSubDomains`; foto original privada (URL assinada); atualizar Next para 16.5.x com teste.

## Para conferir no painel do Supabase
- Advisors → Security Advisor sem alertas.
- Authentication → Sessions: tempo do JWT e limite de sessão; Authentication → Policies/Providers: proteção de senha vazada.
- Database → Backups: frequência e retenção.
