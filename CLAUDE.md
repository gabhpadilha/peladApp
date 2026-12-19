# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Regras do Next.js mantidas pelo `next dev` (ler a doc da versão instalada antes de escrever código Next):
@AGENTS.md

## ⚽ Contexto do Projeto
O **Cancha Club** (chamado PeladApp até 2026-10-24) é uma aplicação web full-stack para gamificar o futebol de salão (futsal) semanal: avaliações pós-jogo (linha: Velocidade, Chute, Passe, Drible, Defesa, Físico; goleiro tem atributos próprios), cartas dinâmicas estilo "Ultimate Team" com OVR atualizado e um sorteio inteligente (Draft) que equilibra os times pelo OVR dos jogadores.

Design mobile-first é inegociável: a interação principal (dar notas no vestiário) acontece no celular.
**Estado atual:** tudo lê o Supabase (não há mais mocks). Home (`/`) e atleta (`/jogadores/[id]`) leem de `lib/league.ts`; OVR e atributos são sempre calculados das avaliações (`lib/ovr.ts`, `lib/players.ts`); o **OVR é a média das 2 maiores das 3 estatísticas da carta** (Ataque = VEL e CHU, Criação = PAS e DRI, Defesa = DEF e FIS; no goleiro Paredão = REF e ELA, Leitura = POS e SAI, Saída = REP e PÉS; `lib/card-stats.ts`, `card_ovr` no banco; regra completa e histórico em `setor-rodada`). Contas: **só o dono da pelada cria e gerencia**, em `/elenco`, por **nome de usuário, sem e-mail**, com senha gerada e troca opcional (detalhes em `setor-engenharia`). Não existe mais link de convite/cadastro. Login por usuário (ou e-mail, nas contas antigas) e senha (`/entrar`), "Sair" na página Eu. `/bem-vindo` cria a pelada (só o 1º organizador) e leva ao `/elenco`. A antiga `/pelada` virou duas páginas (`/pelada` redireciona para `/rodadas` em `next.config.ts`): **`/rodadas`** (atração principal: nova rodada com data + confirmados do WhatsApp + **sorteio dos times pelo OVR**, lista de rodadas e fechar rodada) e **`/elenco`** (gestão de cadastro, **só o Administrador**: quem não é vai para o Início; cadastrar jogador e painel "Gerenciar" com foto, editar dados, promoção a organizador, redefinir senha e desativar/reativar). A própria conta fica em **`/eu`**: a carta, **Minhas skins** (a skin que veste a sua carta), "Sua foto", "Seu nome e apelido", "Sua senha" e "Sair". Sem placar: os times revezam. Todas as rotas exigem login (`proxy.ts`), menos `/entrar`, `/auth/*`, `/termos`, `/privacidade` e `/apresentacao` (lista em `lib/supabase/proxy.ts`; quem não está logado e abre `/` vê a apresentação).

**Foco do produto:** é um "fantasy" da pelada: nota, carta, OVR e sorteio. Confirmação de presença e placar ficam no WhatsApp; não construa gestão de pelada além do necessário.

**Design system:** as decisões visuais que valem para toda tela estão em `.claude/rules/design-system.md` (carregado automaticamente); as de cada assunto, no setor. Leia os dois antes de criar UI.

## 🧭 Setores (como o trabalho é organizado, desde 2026-11-30)

O dono do app fala só com a conversa principal (a **Direção**). A Direção identifica o assunto, carrega a skill do setor e, para trabalho pesado e isolado, chama um subagente. Cada setor é uma pasta em `.claude/skills/setor-<nome>/` com `SKILL.md` (o que é, quando usar e o que ler), `conhecimento.md` (regras e decisões até 2026-11-30, movidas palavra por palavra deste arquivo e do `design-system.md`), `decisoes.md` (decisões novas, com data e motivo, a mais nova em cima), `recusados.md` e `referencias.md`. Design em `docs/superpowers/specs/2026-11-30-setores-agentes-design.md`; conferência da mudança em `docs/setores-conferencia.md`.

| Setor | Pasta | Assuntos |
|---|---|---|
| Estúdio de cartas | `setor-cartas` | skins, cartas especiais, raridade, peças do Gemini, verso, capa de pacote, vídeos do Blender, lançamentos |
| Rodada | `setor-rodada` | criar e fechar rodada, sorteio, mesa tática, notas, votação rápida, gols, punição, prêmios, OVR, revelação |
| Economia do jogo | `setor-economia` | XP, nível, CanchaCoins, Loja, pacotes, Mercado, venda rápida, objetivos, prêmios do mês, ranking por pontos |
| Interface | `setor-interface` | telas, navegação, Home, atleta, Eu, Elenco, foto do jogador, revisão de UI/UX |
| Engenharia | `setor-engenharia` | Supabase, RLS, migrations, segurança, desempenho, recorte de foto, push, multi-pelada, Comunidade, deploy |
| Marca e marketing | `setor-marketing` | marca e logo, guia de marca, Instagram, posts, vídeos, página de apresentação, patch notes |
| Financeiro | `setor-financeiro` | preço do plano, cobrança, custos, separar o pessoal da empresa |
| Jurídico | `setor-juridico` | termos, privacidade, LGPD, exclusão de conta, CNPJ, INPI, contratos, advogada |
| Serviços e fornecedores | `setor-servicos` | Supabase, Vercel, domínio, e-mail, Hugging Face, remove.bg, Gemini, planos pagos e cotas |
| Atendimento | `setor-atendimento` | primeiro contato, criar pelada no `/admin`, boas-vindas ao organizador, dúvidas frequentes |
| Minigame | `setor-minigame` | minigame 3D de pênalti e falta (protótipo fora do app): controles, física, goleiro, visual, testes e recompensa (desde 2026-12-19) |

**Regra da Direção:**
- Antes de trabalhar num assunto, carregue a skill do setor (pedido que toca dois setores carrega os dois).
- Decisão nova do dono vai para o `decisoes.md` do setor, com data e motivo; se ela muda algo do `conhecimento.md`, corrija lá também. **Não acrescente mais decisões neste arquivo**: aqui fica só o que vale para todo o projeto.
- **Só a Direção sobe na `main`** (decisão do dono do app em 2026-12-01, depois de três sessões mexerem no app ao mesmo tempo). As outras sessões (inclusive as abertas à parte, como a do Blender) trabalham **na própria branch**, nunca na `main`, e avisam a Direção quando terminam (`send_message` para a sessão "[Direção] Organização por setores", ou o dono traz o resultado). A Direção junta com a `main` atual, confere (tipos, lint, build e a tela) e sobe com o ok do dono. **Depois de todo push na `main`, a Direção atualiza a pasta principal do PC** (`git -C /home/gabriellinux/projetoFut/peladApp pull --ff-only`): as sessões novas leem skills e subagentes de lá (em 2026-12-07 ela estava 186 commits atrás e nenhuma sessão via os setores). Antes de começar, toda sessão faz `git fetch origin main` e parte da `main` mais nova.
- Subagentes em `.claude/agents/` (desde 2026-11-30), só para trabalho pesado e isolado; começam pelo `SKILL.md` do setor, devolvem o resultado à Direção e nunca decidem o que é do dono, publicam, fazem push, aplicam migration ou gastam:

| Subagente | Setor | Para quê |
|---|---|---|
| `pesquisa-servicos` (Sonnet) | Serviços e fornecedores | comparar fornecedores e planos, com fontes e datas |
| `auditoria-engenharia` (Opus) | Engenharia | auditoria de segurança e desempenho (só lê) |
| `pesquisa-marketing` (Sonnet) | Marca e marketing | referências, concorrentes, pautas e roteiros de post |
| `montagem-cartas` (Sonnet) | Estúdio de cartas | montar carta ou skin das peças do Gemini e gerar prévias |
| `teste-minigame` (Sonnet) | Minigame | chutes simulados, equilíbrio e prints do protótipo |

- **Modelo de cada subagente** (desde 2026-12-07, pedido do dono do app para economizar): antes de chamar um subagente, a Direção carrega a skill `escolher-modelo` e passa o `model` dela (`haiku` para o mecânico, `sonnet` para o dia a dia, `opus` para banco, segurança e o que é arriscado). Os subagentes de `.claude/agents/` já têm o modelo no próprio arquivo.
- **Skills da Direção** (desde 2026-12-06, de todo o projeto): `escolher-modelo` (modelo de cada subagente), `organizar-pedido` (pedido grande ou vago vira Objetivo/Contexto/Pronto é/Evitar/Como conferir, com até 5 perguntas), `passagem` (handoff ao trocar de sessão), `limpeza-setores` (faxina semanal: velho, contradição, duplicado, arquivo longo; só muda com o ok do dono) e `revisao-do-dia` (lê as sessões e propõe mudanças em `docs/agentes/propostas/`, sem aplicar).
- **Skills externas** (instaladas com `npx skills add`, fontes em `skills-lock.json`, revisadas antes de instalar): cada setor lista as suas no próprio `SKILL.md`. As regras do setor sempre vencem a skill externa. **Animações e renders 3D são feitos no Blender** (decisão do dono do app em 2026-11-30), com as skills `blender-*`.

## 🛠️ Tech Stack
- **Instalado:** Next.js 16.4.6 (App Router, Turbopack; versão fixa, sem `^`, por segurança; histórico das atualizações em `setor-engenharia/decisoes.md`), React 19.3, TypeScript 5 (`strict`), Tailwind CSS 4, ESLint 9 (flat config), shadcn/ui (base Radix, preset `nova`, ícones Lucide; config em `components.json`), React Hook Form + Zod 4 + `@hookform/resolvers`, `modern-screenshot` (story das cartas especiais), `sharp` (imagens), `onnxruntime-node` e `@mediapipe/tasks-vision` (recorte da foto), `web-push` (notificações) e `three` (devDependency, scripts de arte).
- **Supabase** (`@supabase/ssr` + `@supabase/supabase-js`, CLI `supabase` como devDependency): projeto remoto "gabhpadilha's Project" (ref `kmpdmbowtkzxmsanddio`, região us-east-1), já linkado. A conta também tem o projeto `vitrine-guaratuba`, que **não** é deste app: nunca rode comandos nele.
- **Planejado** (confira o `package.json` antes de importar): Framer Motion (animação das cartas), Jest + React Testing Library.

## 🗄️ Supabase
- Projeto remoto, clients, login por usuário, schema, regras do banco, sessão, advisors, scripts de teste e consultas: `setor-engenharia`. Rodadas, avaliações, média aparada e prêmios no banco: `setor-rodada`. XP, nível e Loja: `setor-economia`.
- **Permissões (decisão do dono do app):**
  - **Dono da pelada** (`groups.created_by`, `membership.isOwner`, `is_group_owner`; **na UI se chama "Administrador"**, nunca "dono"): é o único que gerencia pessoas. Cadastra (`createPlayer`), edita qualquer cadastro (`editPlayer`), redefine senha, desativa/reativa (`set_member_active`) e promove/rebaixa organizador (`set_member_role`). É sempre organizador.
  - **Organizador promovido:** só cria e fecha rodadas. Não mexe no cadastro de ninguém e não vê o Elenco.
  - **Todo jogador:** edita só o próprio nome e apelido (`updateOwnProfile`, em Eu → "Seu nome e apelido") e a própria senha. Posição e usuário ficam com o dono.
  - **No banco:** a policy de update de `group_members` aceita a própria linha ou o dono; o trigger `guard_member_self_update` impede trocar a própria posição; delete só pelo dono.

## 💻 Ambiente & Comandos
Desenvolvimento no VS Code + WSL (Ubuntu), com Node 20 via nvm. Se o Claude rodar no Windows sobre `\\wsl.localhost\...`, `git`/`node`/`npm` não estão no PATH do Windows. Rode-os pelo WSL, com shell interativo para o nvm carregar:
`wsl.exe -d ubuntu-26.04 --cd /home/gabriellinux/projetoFut/peladApp -- bash -ic "npm run lint"`

**Checkout principal pode estar desatualizado:** as worktrees (`.claude/worktrees/*`) não têm `node_modules`, então a doc do Next (`node_modules/next/dist/docs/`, pedida no `AGENTS.md`) e o comando acima usam o checkout principal. Em 2026-12-06 ele estava na `main` local da 3.38.0, com o Next 16.4.0 instalado (o `package.json` pede 16.4.6). Antes de ler a doc do Next ou rodar comandos por ele, faça `git pull` e `npm install` no checkout principal (ou `npm ci` na worktree).

- `npm run dev`: servidor local (porta 3000)
- `npm run build` / `npm start`: build e servidor de produção
- `npm run lint`: ESLint CLI (`next lint` não existe mais no Next 16, e o `next build` não roda lint)
- `npm run type-check`: `tsc --noEmit`
- `npx next typegen`: gera em `.next/` os helpers globais de rota (`PageProps`, `LayoutProps`, `RouteContext`), usados sem import (ex: `app/layout.tsx`). Num clone limpo ou após apagar `.next`, rode antes do `type-check` (ou suba o `dev`); senão o `tsc` falha com `Cannot find name 'LayoutProps'`.
- Sem Jest nem script `test`. Testes do banco rodam no PGlite (`supabase/tests/*`, sem tocar no banco real; comando em `setor-engenharia/conhecimento-supabase.md`).
- `npx supabase migration new <nome>` → editar o SQL → `npx supabase db push --dry-run` → `npx supabase db push`.
- `npm run db:types`: regenera `types/database.ts` (tipos do banco, usados nos clients) depois de toda migration. À mão só quando o CLI não está disponível (ex.: sessão na nuvem), avisando o dono do app (decisão de 2026-12-06).
- O CLI precisa de `npx supabase login` feito no WSL; o token fica no keyring da sessão.

## 🏗️ Architecture
- **Rotas:** App Router em `app/` (sem grupos `(…)`). Cada rota segue `page.tsx` (Server Component) + `_components/` + `_actions/` + `_data-access/`, conforme `.claude/rules/rules-global.md` (carregado automaticamente).
- **Código compartilhado fica na raiz.** Não existe `src/`; o alias `@/*` aponta para a raiz (README e regras já usam `components/`):
  - `components/ui/`: primitivos do shadcn/ui
  - `components/`: componentes de feature usados por mais de uma rota (ex: `player-card.tsx`, `cancha-card.tsx`)
  - `lib/`: clients do Supabase, cálculo de OVR e algoritmo do sorteio (`lib/draft.ts`)
  - `types/`: tipos globais (`Match`, `Evaluation`, `PlayerPosition`) e schemas Zod compartilhados
- **Server Components por padrão;** `'use client'` só nas folhas da árvore (animação, hooks, eventos, APIs do browser).
- **Performance:** padrões da auditoria de 2026-10-22 (agrupar notas num `Map` em vez de `filter` dentro de laço, consultas em paralelo, `memo` na mesa tática) em `setor-engenharia/conhecimento-supabase.md`; mantenha-os ao mexer em `buildPlayers`, `getLeague`, `getMatchPerformances` e na mesa tática.
- **Mutações:** exclusivamente via Server Actions (no `_actions/` da rota). NUNCA chamar o Supabase/DB direto em Client Components.
- **Cache Components ligado** (`cacheComponents` + `partialPrefetching` em `next.config.ts`), o que muda o modelo de dados:
  - Nada é cacheado por padrão; cache é opt-in com `"use cache"` + `cacheLife`/`cacheTag`.
  - Componente que lê `cookies()`, `headers()`, `params`, `searchParams` ou dado não cacheado (ex: query ao Supabase) precisa de um `<Suspense>` acima dele; senão o Next acusa "blocking route" e o build pode falhar.
  - `"use cache"` não pode chamar `cookies()`/`headers()`: leia fora e passe o valor como argumento (ou use `"use cache: private"`). Como o client server-side do Supabase lê cookies, UI que depende da sessão faz streaming atrás de `<Suspense>`. Guia: `node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md`.
  - A navegação mantém a rota anterior montada em `<Activity mode="hidden">`: estado de formulário sobrevive ao voltar, e os effects são limpos ao esconder e recriados ao reaparecer.
  - `<Link>` pré-carrega só o App Shell estático da rota; o que depende de `params`/`searchParams` carrega após a navegação, a menos que o link use `prefetch={true}`.
- **Tailwind entra por um loader do Turbopack** (`turbopack.rules['*.css']` → `@tailwindcss/turbopack`), sem `postcss.config`. Não adicione PostCSS nem rode com `--webpack`: o CSS deixaria de ser processado.

## ✍️ Code Style
- NEVER use `any` explícito — usar `unknown` + type guard.
- Imports: ES modules (import/export), sem require().
- Tailwind only — sem CSS inline, sem styled-components.
- Tailwind 4 é CSS-first: não existe `tailwind.config.ts`. Novos design tokens (ex: cores de raridade das cartas) vão no bloco `@theme` de `app/globals.css`.
- Nomes de arquivo em kebab-case (`player-card.tsx`); componentes em PascalCase (`PlayerCard`).

## 🔐 Environment Variables
- `NEXT_PUBLIC_*` apenas para chaves públicas do Supabase no client.
- Segredos (chave secreta do Supabase): só no servidor, regra em `.claude/rules/rules-global.md` ("Server Actions").
- Copiar `.env.example` para `.env.local` ao configurar o ambiente (o `.gitignore` ignora `.env*`, exceto `.env.example`).

## 🔄 Workflow
- **Versão (versionamento semântico, `package.json` + tag `vX.Y.Z` no Git):** lançamento oficial = **1.0.0** em 2026-10-22 (1ª rodada real). Correção sem novidade sobe o último número (1.0.1), função nova sobe o do meio (1.1.0, ex.: o evento de dezembro), mudança grande no jeito de usar sobe o primeiro (2.0.0). A cada push na `main` que mereça versão, perguntar ao dono do app qual número subir, atualizar com `npm version X.Y.Z --no-git-tag-version` e criar a tag. **Mudança só de arte, ou de carta guardada para evento que o app ainda não mostra, não sobe versão nem cria tag** (dono do app, 2026-11-09: "se o app em si não mudou, não precisa de versão nova"): commite e suba sem perguntar o número.
- ALWAYS run `npm run type-check && npm run lint` após uma série de mudanças.
- Quando o Jest estiver configurado: rodar um teste por vez, não a suíte completa (`npm run test -- NomeDoArquivo`).
- Branch naming: `feat/`, `fix/`, `chore/` + descrição em kebab-case.
- Commits em inglês, imperativo: "add player rating mutation".

## 🤝 Como trabalhar com o dono do app
- **Sempre em pt-BR** nas respostas, nos textos da UI e na documentação; só commits e nomes de código em inglês.
- **Ciclo de cada pedido:** implementar → `type-check`, `lint` e `build` → conferir a tela (no celular; bug só de iPhone no WebKit do Playwright) → registrar no `decisoes.md` do setor (e corrigir o `conhecimento.md` dele, se mudou algo de lá; este arquivo e o `design-system.md` só quando a regra vale para todo o projeto) → perguntar **"Faço push direto na main?"**. Com o "push na main", commitar e mandar para a `main` **sem PR** (a Vercel publica a `main`); a branch de trabalho segue a `main`.
- **Nunca commitar `.env.example` nem `.claude/settings.local.json`** (ficam modificados localmente de propósito) nem arquivos de prévia, `__pycache__` ou chaves.
- **UI nova ou mudança visual grande:** antes de implementar, mandar uma **prévia visual** (print no tamanho do celular, com dados fictícios) e esperar a aprovação. Prévias temporárias ficam em `app/auth/previa/<nome>` (rota pública) e são apagadas antes do commit.
- **Banco de produção** (migration, Storage, dados): pedir o ok antes de aplicar; o dry-run vem antes.
- **Projeto sem custos:** só planos gratuitos e modelos abertos; nada pago, nem barato por uso.
- **Nunca imprimir nem pedir chaves secretas** no chat; ler `.env.local` só para saber se a variável existe.
- **Sessão na nuvem** (sem WSL, sem o login do CLI do Supabase e da Vercel desta máquina): `npm` e `git` rodam direto; migration, `db:types`, consultas ao banco e logs da Vercel podem não estar disponíveis. Nesse caso, a migration pode ser aplicada pela API de gerenciamento do Supabase (`api.supabase.com/v1/projects/<ref>/database/query`, porque o `db push` não conecta) **só com o ok do dono do app, depois de mostrar o SQL e o dry-run** (decisão de 2026-12-06); sem o ok, deixe a migration pronta e peça para ele aplicar na máquina dele (`npx supabase db push` e `npm run db:types`). Tipos à mão nesse caso, avisando.

## 🗺️ Próximos passos (combinados com o dono do app)
Cada item mora no setor dele (procure no `conhecimento.md` e no `decisoes.md`):
- Revisão geral de UI/UX, slide novo no `NewsSlider` para cada novidade, linha do tempo no radar: `setor-interface`.
- Fechamento automático da rodada em 24h, animação de revelação do OVR, roteiro de gols: `setor-rodada`.
- Itens novos na Loja por nível e evento, objetivos semanais, passe de batalha, mercado: `setor-economia`.
- Calendário de eventos e cartas futuras, regras para cartas premium e temas: `setor-cartas`.
- Controle de cobrança no `/admin` (projeto à parte, fase 4 do design dos setores): `setor-financeiro`.

## ⚠️ Common Gotchas (Next 16)
- `middleware.ts` virou `proxy.ts`: fica na raiz (mesmo nível de `app/`), exporta `function proxy` e roda só em Node. É onde proteger rotas logadas com Supabase Auth.
- `params`, `searchParams`, `cookies()` e `headers()` são Promises: sempre `await`. Tipar páginas com `PageProps<'/rota/[id]'>`.
- `revalidatePath()` e `revalidateTag()` só funcionam em Server Actions/Route Handlers; `updateTag()` só em Server Actions. `revalidateTag(tag, 'max')` agora exige o 2º argumento. Use `updateTag(tag)` quando o usuário precisa ver a própria mudança na hora (ex: OVR após enviar as notas).
- Supabase no server: `@supabase/ssr` com `createServerClient` (cookies via `await cookies()`). No client: `createBrowserClient`.
- Imagens externas (ex: fotos de perfil no Supabase Storage) precisam de `images.remotePatterns` no `next.config.ts`.
- **Bug visual só no iPhone:** reproduza no WebKit do Playwright (motor do Safari). No Ubuntu 26.04 ele não é suportado oficialmente: instale com `PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64 npx playwright install webkit`, copie `libicu74`, `libxml2` e `libvpx9` do Ubuntu 24.04 (extraídos dos `.deb`, sem sudo) para `~/.cache/ms-playwright/webkit-*/minibrowser-wpe/sys/lib/` e rode com `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`. Na carta, evite `mix-blend-mode` e máscaras com `url(...)` da foto: no iPhone viram um retângulo com faixas (o WebKit do Playwright só reproduz o caso do `mix-blend-mode`).
- Editando de fora do WSL, o `next dev` às vezes continua servindo o `globals.css` antigo (cache do loader do Tailwind): as classes novas aparecem, mas as variáveis de `:root` ficam velhas. Se token novo não aparecer, confira com `npm run build` (ou `npx next start -p 3100` para ver) e reinicie o dev.

## 💰 Economia de contexto
- Antes de ler um arquivo inteiro, procure com grep e leia apenas o que precisar.
- Exploração grande (muitos arquivos) vai para um subagente (Explore) e volta só o resumo; consulta pequena é grep direto.
- Mostre o diff, não o arquivo completo.
- Não repita o que já decidimos nesta sessão.
- Se mudarmos de tarefa, proponha /compact ou uma nova sessão.
- Respostas curtas por padrão.
