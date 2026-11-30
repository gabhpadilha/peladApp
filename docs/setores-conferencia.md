# Conferência da organização por setores (2026-11-30)

Para onde foi cada trecho do `CLAUDE.md` e do `.claude/rules/design-system.md` na fase 1 do design (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O texto foi movido **palavra por palavra** por script e conferido depois: todos os trechos aparecem iguais no destino, menos os 2 que foram reescritos de propósito (no fim, com o texto original inteiro). A versão anterior inteira continua no Git (commit anterior a esta mudança).

Os números de linha são os dos arquivos antes da mudança. A linha 13 do `CLAUDE.md` ("Estado atual", 19 mil caracteres) foi dividida em trechos pelos assuntos.

## Do `CLAUDE.md`

| Origem | Começo do trecho | Destino |
|---|---|---|
| linha 1 | CLAUDE.md | `CLAUDE.md`, `setor-cartas/conhecimento.md`, `setor-servicos/conhecimento.md`, `setor-marketing/conhecimento.md`, `setor-economia/conhecimento.md`, `setor-engenharia/conhecimento.md`, `setor-rodada/conhecimento.md`, `setor-interface/conhecimento.md`, `setor-juridico/conhecimento.md` |
| linha 3 | This file provides guidance to Claude Code (claude.ai/code) when working with code in this… | `CLAUDE.md` |
| linha 5 | Regras do Next.js mantidas pelo `next dev` (ler a doc da versão instalada antes de escreve… | `CLAUDE.md` |
| linha 6 | @AGENTS.md | `CLAUDE.md` |
| linha 8 | ⚽ Contexto do Projeto | `CLAUDE.md` |
| linha 9 | O **Cancha Club** (chamado PeladApp até 2026-10-24) é uma aplicação web full-stack para ga… | `CLAUDE.md` |
| linha 11 | Design mobile-first é inegociável: a interação principal (dar notas no vestiário) acontece… | `CLAUDE.md` |
| linha 13 · trecho 0 | **Estado atual:** tudo lê o Supabase (não há mais mocks). Home (`/`) e atleta (`/jogadores… | `CLAUDE.md` |
| linha 13 · trecho 1 | **Mesa tática (`/rodadas/[matchId]`)**: a partida em campo (Branco x Preto, 1-2-1, titular… | `setor-rodada/conhecimento.md` |
| linha 13 · trecho 2 | **Fechar a rodada exige 5 envios completos** (`MIN_SUBMISSIONS_TO_CLOSE` em `lib/round-rul… | `setor-rodada/conhecimento.md` |
| linha 13 · trecho 3a | **É um PWA** (desde 2026-10-24): `app/manifest.ts` (tela cheia, `#0b130f`), ícone em `app/… | `setor-engenharia/conhecimento.md` |
| linha 13 · trecho 3b | Cartas especiais colecionáveis: **por voto** na tela de notas só o **Gol da Rodada**; **pe… | `setor-rodada/conhecimento.md` |
| linha 13 · trecho 4 | **As cartas já ganhas guardam o tema delas** (`awards.theme`): as de Halloween continuam c… | `setor-cartas/conhecimento.md` |
| linha 13 · trecho 5a | **Compartilhar nos stories:** na Coleção, o dono da carta (só ele) tem "Compartilhar nos s… | `setor-cartas/conhecimento.md` |
| linha 13 · trecho 5b | Ao fechar, a home de cada um mostra **"Confira os vencedores"** até ele abrir o pacote em … | `setor-rodada/conhecimento.md` |
| linha 13 · trecho 5c | O atleta tem duas abas: **Estatísticas** (`/jogadores/[id]`: próxima faixa, destaques, est… | `setor-interface/conhecimento.md` |
| linha 13 · trecho 5d | Foto do jogador: **upload pelo app** ("Sua foto" em `/eu` para cada um; "Gerenciar → Foto"… | `setor-interface/conhecimento.md` |
| linha 13 · trecho 6 | **XP, nível e CanchaCoins** (`lib/progression.ts`, derivados do histórico como o OVR, só r… | `setor-economia/conhecimento.md` |
| linha 13 · trecho 7 | **Promoções** em `lib/shop-sale.ts` (`SHOP_SALES`: hoje a Black Friday, -30% em tudo de 31… | `setor-economia/conhecimento.md` |
| linha 13 · trecho 8 | **Cartas de vitrine** (home, prêmio de primeiro login, Loja, Coleção vazia) mostram **só o… | `setor-cartas/conhecimento.md` |
| linha 13 · trecho 9 | **Navegação (`MainNav`, decisão do dono do app em 2026-10-22: uma por aparelho, cada tela … | `setor-interface/conhecimento.md` |
| linha 13 · trecho 10 | **Gols confirmados (2026-11-01, design em `docs/superpowers/specs/2026-11-01-gols-confirma… | `setor-rodada/conhecimento.md` |
| linha 13 · trecho 11 | **Quem não informar até a rodada fechar fica com 0 gols** (sem regra de tempo). O próprio … | `setor-rodada/conhecimento.md` |
| linha 13 · trecho 12 | **Votação com 3 notas (2026-11-02, decisão do dono do app; design em `docs/superpowers/spe… | `setor-rodada/conhecimento.md` |
| linha 13 · trecho 13 | **Etapa 2:** a nota da rodada passa a ser o **OVR da rodada** (média das 2 maiores das 3 e… | `setor-rodada/conhecimento.md` |
| linha 13 · trecho 14 | **Etapa 3 (feita):** a aba Estatísticas do atleta mostra as **3 estatísticas da carta** (`… | `setor-rodada/conhecimento.md` |
| linha 13 · trecho 15 | **Ranking por pontos (2026-11-02, decisão do dono do app, modelo da WSL: cada rodada fecha… | `setor-economia/conhecimento.md` |
| linha 13 · trecho 16 | **Ranking por OVR de volta no Placar (2026-11-12, versão 3.34.0, pedido do dono do app):**… | `setor-economia/conhecimento.md` |
| linha 13 · trecho 17 | **Campeão do Mês** (`campeao_do_mes`, 2026-11-02; recorte refeito em 2026-11-04 para ter o… | `setor-economia/conhecimento.md` |
| linha 15a | **Nome (decisão do dono do app em 2026-10-24):** o app se chama **Cancha Club** (já existi… | `setor-marketing/conhecimento.md` |
| linha 15b | **Domínio `canchaclub.com.br` registrado pelo dono do app em 2026-11-04** (Registro.br, ex… | `setor-servicos/conhecimento.md` |
| linha 17 | **Várias peladas no mesmo app (2026-11-06, versão 3.11.0; design em `docs/superpowers/spec… | `setor-engenharia/conhecimento.md` |
| linha 19 | **Comunidade entre peladas (2026-11-06, versão 3.12.0; design em `docs/superpowers/specs/2… | `setor-engenharia/conhecimento.md` |
| linha 21 | **Termos de Uso e Política de Privacidade (2026-11-06, texto gerado por IA: REVISAR COM AD… | `setor-juridico/conhecimento.md` |
| linha 23 | **Corrigir a lista da rodada aberta (2026-11-06, migration `20261107150000`, função `updat… | `setor-rodada/conhecimento.md` |
| linha 25 | **Pedido de exclusão da própria conta (2026-11-06, LGPD; migration `20261107160000`):** em… | `setor-juridico/conhecimento.md` |
| linha 27 | **OVR de carreira e gols no Ataque (2026-11-08, decisão do dono do app; na `main` e migrat… | `setor-rodada/conhecimento.md` |
| linha 29 | **Noite de premiação em vídeos do Blender (2026-11-11, aprovada pelo dono do app em vídeo,… | `setor-cartas/conhecimento.md` |
| linha 31 | **Pacotes de skins (2026-11-08, na `main` desde a versão 3.23.0 em 2026-11-10, **sempre li… | `setor-economia/conhecimento.md` |
| linha 33 | **Skin repetida vira cópia extra (2026-11-14, pedido do dono do app: "ou venda no mercado … | `setor-economia/conhecimento.md` |
| linha 35 | **Épicas novas de novembro (2026-11-12, aprovadas pelo dono do app; versão 3.36.0):** Gran… | `setor-cartas/conhecimento.md` |
| linha 37 | **Maré-Rei, lendária nova de novembro (2026-11-12, aprovada pelo dono do app, "irado"; ver… | `setor-cartas/conhecimento.md` |
| linha 39 | **Slide de lançamento de skins nos pacotes (2026-11-12, aprovado pelo dono do app, versão … | `setor-cartas/conhecimento.md` |
| linha 41 | **Prêmios do mês em pacotes (2026-11-12, aprovado pelo dono do app; na `main`; design em `… | `setor-economia/conhecimento.md` |
| linha 43 | **Organizador confirma os gols sozinho (2026-11-13, pedido do dono do app; versão 3.39.0; … | `setor-rodada/conhecimento.md` |
| linha 45 | **Votação rápida (2026-11-28, pedido do dono do app: "simplificar para os mais preguiçosos… | `setor-rodada/conhecimento.md` |
| linha 47 | **Punição de quem não vota (2026-11-28, pedido do dono do app: "a pessoa fica shadow, rece… | `setor-rodada/conhecimento.md` |
| linha 49 | **Lista de rodadas compacta (2026-11-11, versão 3.31.1):** em `/rodadas`, rodadas fechadas… | `setor-rodada/conhecimento.md` |
| linha 51 | **Auditoria de segurança e performance (2026-11-12, relatório em `docs/auditoria-seguranca… | `setor-engenharia/conhecimento.md` |
| linha 53 | **Patch notes no app (2026-11-12, pedido do dono do app: "colocar os patch notes no site, … | `setor-marketing/conhecimento.md` |
| linha 55 | **Pacote de boas-vindas (2026-11-13, pedido do dono do app, para todos testarem a mecânica… | `setor-economia/conhecimento.md` |
| linha 57 | **Venda rápida de skins (2026-11-12, pedido do dono do app; migration `20261112120000_quic… | `setor-economia/conhecimento.md` |
| linha 59 | **Pacotes à venda na Loja (2026-11-11, decisão do dono do app: "tirar as skins do evento e… | `setor-economia/conhecimento.md` |
| linha 61 | **Capa única do pacote (2026-11-10, aprovada pelo dono do app):** `components/pack-cover.t… | `setor-cartas/conhecimento.md` |
| linha 63 | **Mercado de skins (2026-11-09, versão 3.22.0, na `main`; migration aplicada em produção p… | `setor-economia/conhecimento.md` |
| linha 65 | **Objetivos do mês (2026-11-10, na branch `feat/pacotes`, NADA em produção; design em `doc… | `setor-economia/conhecimento.md` |
| linha 67 | **Página de apresentação (2026-11-28, versão 3.44.0, aprovada pelo dono do app):** quem nã… | `setor-marketing/conhecimento.md` |
| linha 69 | **Foco do produto:** é um "fantasy" da pelada: nota, carta, OVR e sorteio. Confirmação de … | `CLAUDE.md` |
| linha 71 | **Carta com identidade própria (versão 2.0.0, 2026-10-29, decisão do dono do app: sair do … | `setor-cartas/conhecimento.md` |
| linha 73 | **Design system:** todas as decisões visuais e de UX (tema, paleta, raridade, anatomia da … | reescrito (ver abaixo) |
| linha 75 | **Carta-base dos prêmios (2026-11-09, decisão do dono do app):** os prêmios individuais de… | `setor-cartas/conhecimento.md` |
| linha 77 | 🛠️ Tech Stack | `CLAUDE.md` |
| linha 78 | **Instalado:** Next.js 16.4.6 (App Router, Turbopack; versão fixa, sem `^`: a 16.4.0 tinha… | `CLAUDE.md` |
| linha 79 | **Supabase** (`@supabase/ssr` + `@supabase/supabase-js`, CLI `supabase` como devDependency… | `CLAUDE.md` |
| linha 80 | **Planejado** (confira o `package.json` antes de importar): Framer Motion (animação das ca… | `CLAUDE.md` |
| linha 82 | 🗄️ Supabase | `CLAUDE.md` |
| linha 83 | **Clients:** `lib/supabase/server.ts` (Server Components/Actions/Route Handlers, um por re… | `setor-engenharia/conhecimento.md` |
| linha 84 | **Login por usuário (`lib/username.ts`):** o Auth exige e-mail, então o usuário vira um e-… | `setor-engenharia/conhecimento.md` |
| linha 85 | **Senha gerada, troca opcional:** `createPlayer` e "Redefinir senha" geram a senha (`lib/t… | `setor-engenharia/conhecimento.md` |
| linha 86 | **Schema:** fonte da verdade em `supabase/migrations/*.sql`; nunca altere o banco pelo das… | `setor-engenharia/conhecimento.md` |
| linha 87 | **Regras garantidas no banco:** só presentes avaliam/são avaliados (FK para `match_attenda… | `setor-engenharia/conhecimento.md` |
| linha 88 | **Sessão (`lib/session.ts`):** `requireUserId(next)`, `requireActiveMembership(next)` (sem… | `setor-engenharia/conhecimento.md` |
| linha 89 | **Auth:** senha, contas criadas já confirmadas pelo admin (`email_confirm: true`). Não há … | `setor-engenharia/conhecimento.md` |
| linha 90 | **`createClient()` chama `await connection()`:** com Partial Prefetching o Next pré-render… | `setor-engenharia/conhecimento.md` |
| linha 91 | **Rodadas:** criar sempre por `create_match(grupo, data, membros[], times[], reservas[])` … | `setor-rodada/conhecimento.md` |
| linha 92 | **Excluir rodada (`deleteMatch`):** qualquer organizador exclui uma rodada criada errada, … | `setor-rodada/conhecimento.md` |
| linha 93 | **Cartas especiais:** votos em `round_votes` (anônimos: cada um só lê os próprios; só pres… | `setor-rodada/conhecimento.md` |
| linha 94 | **XP, nível e Loja (`lib/progression.ts`, `app/loja/`):** nada de XP/moeda é gravado: tudo… | `setor-economia/conhecimento.md` |
| linha 95 | **Permissões (decisão do dono do app):** | `CLAUDE.md` |
| linha 96 | **Dono da pelada** (`groups.created_by`, `membership.isOwner`, `is_group_owner`; **na UI s… | `CLAUDE.md` |
| linha 97 | **Organizador promovido:** só cria e fecha rodadas. Não mexe no cadastro de ninguém e não … | `CLAUDE.md` |
| linha 98 | **Todo jogador:** edita só o próprio nome e apelido (`updateOwnProfile`, em Eu → "Seu nome… | `CLAUDE.md` |
| linha 99 | **No banco:** a policy de update de `group_members` aceita a própria linha ou o dono; o tr… | `CLAUDE.md` |
| linha 100 | **Editar jogador (`editPlayer`):** nome, apelido, posição e usuário (troca o e-mail técnic… | `setor-engenharia/conhecimento.md` |
| linha 101 | **Desativar jogador (não existe excluir):** `group_members.deactivated_at`, só por `set_me… | `setor-engenharia/conhecimento.md` |
| linha 102 | **Avaliações são anônimas:** cada um só lê as notas que deu. Médias vêm de `get_group_scor… | `setor-rodada/conhecimento.md` |
| linha 103 | **Média aparada (migration `20261023120000`, decisão do dono do app em 2026-10-23, modelo … | `setor-rodada/conhecimento.md` |
| linha 104 | **"Jogou no gol" (migration `20261023150000`, decisão do dono do app em 2026-10-23):** pos… | `setor-rodada/conhecimento.md` |
| linha 105 | **Fechar rodada só com 5 envios completos:** `close_match` conta quem deu nota para todos … | `setor-rodada/conhecimento.md` |
| linha 106 | **Advisors** (`npx supabase db advisors --linked`): os avisos `*_security_definer_function… | `setor-engenharia/conhecimento.md` |
| linha 107 | **Jogadores fictícios para teste:** `supabase/scripts/seed-test-players.sql` (12 jogadores… | `setor-engenharia/conhecimento.md` |
| linha 108 | **Consultar o banco remoto:** `npx supabase db query --linked "<sql>"` (prefira contagens;… | `setor-engenharia/conhecimento.md` |
| linha 109 | **Validar migration sem Docker:** o schema foi testado com PGlite simulando `auth.users`/`… | `setor-engenharia/conhecimento.md` |
| linha 110 | **shadcn:** adicionar componentes com `npx shadcn@latest add <nome>` (vão para `components… | `setor-engenharia/conhecimento.md` |
| linha 111 | **Instalar Zod/RHF:** use `npm install zod@^4 ...`; sem fixar o Zod o npm dá ERESOLVE por … | `setor-engenharia/conhecimento.md` |
| linha 113 | 💻 Ambiente & Comandos | `CLAUDE.md` |
| linha 114 | Desenvolvimento no VS Code + WSL (Ubuntu), com Node 20 via nvm. Se o Claude rodar no Windo… | `CLAUDE.md` |
| linha 115 | `wsl.exe -d ubuntu-26.04 --cd /home/gabriellinux/projetoFut/peladApp -- bash -ic "npm run … | `CLAUDE.md` |
| linha 117 | `npm run dev`: servidor local (porta 3000) | `CLAUDE.md` |
| linha 118 | `npm run build` / `npm start`: build e servidor de produção | `CLAUDE.md` |
| linha 119 | `npm run lint`: ESLint CLI (`next lint` não existe mais no Next 16, e o `next build` não r… | `CLAUDE.md` |
| linha 120 | `npm run type-check`: `tsc --noEmit` | `CLAUDE.md` |
| linha 121 | `npx next typegen`: gera em `.next/` os helpers globais de rota (`PageProps`, `LayoutProps… | `CLAUDE.md` |
| linha 122 | Ainda não há test runner nem script `test`. | `CLAUDE.md` |
| linha 123 | `npx supabase migration new <nome>` → editar o SQL → `npx supabase db push --dry-run` → `n… | `CLAUDE.md` |
| linha 124 | `npm run db:types`: regenera `types/database.ts` (tipos do banco, usados nos clients) depo… | `CLAUDE.md` |
| linha 125 | O CLI precisa de `npx supabase login` feito no WSL; o token fica no keyring da sessão. | `CLAUDE.md` |
| linha 127 | 🏗️ Architecture | `CLAUDE.md` |
| linha 128 | **Rotas:** App Router em `app/`, agrupadas por `(grupo)/` (ex: `(auth)`, `(dashboard)`). C… | `CLAUDE.md` |
| linha 129 | **Código compartilhado fica na raiz.** Não existe `src/`; o alias `@/*` aponta para a raiz… | `CLAUDE.md` |
| linha 130 | `components/ui/`: primitivos do shadcn/ui | `CLAUDE.md` |
| linha 131 | `components/`: componentes de feature usados por mais de uma rota (ex: `player-card.tsx`, … | `CLAUDE.md` |
| linha 132 | `lib/`: clients do Supabase, cálculo de OVR e algoritmo do Draft | `CLAUDE.md` |
| linha 133 | `types/`: tipos globais (`Player`, `Match`, `Rating`) e schemas Zod compartilhados | `CLAUDE.md` |
| linha 134 | **Server Components por padrão;** `'use client'` só nas folhas da árvore (framer-motion, h… | `CLAUDE.md` |
| linha 135 | **Performance (auditoria de 2026-10-22, sem mudar função nem visual):** cálculos sobre not… | `CLAUDE.md` |
| linha 136 | **Mutações:** exclusivamente via Server Actions (no `_actions/` da rota). NUNCA chamar o S… | `CLAUDE.md` |
| linha 137 | **Cache Components ligado** (`cacheComponents` + `partialPrefetching` em `next.config.ts`)… | `CLAUDE.md` |
| linha 138 | Nada é cacheado por padrão; cache é opt-in com `"use cache"` + `cacheLife`/`cacheTag`. | `CLAUDE.md` |
| linha 139 | Componente que lê `cookies()`, `headers()`, `params`, `searchParams` ou dado não cacheado … | `CLAUDE.md` |
| linha 140 | `"use cache"` não pode chamar `cookies()`/`headers()`: leia fora e passe o valor como argu… | `CLAUDE.md` |
| linha 141 | A navegação mantém a rota anterior montada em `<Activity mode="hidden">`: estado de formul… | `CLAUDE.md` |
| linha 142 | `<Link>` pré-carrega só o App Shell estático da rota; o que depende de `params`/`searchPar… | `CLAUDE.md` |
| linha 143 | **Tailwind entra por um loader do Turbopack** (`turbopack.rules['*.css']` → `@tailwindcss/… | `CLAUDE.md` |
| linha 145 | ✍️ Code Style | `CLAUDE.md` |
| linha 146 | NEVER use `any` explícito — usar `unknown` + type guard. | `CLAUDE.md` |
| linha 147 | Imports: ES modules (import/export), sem require(). | `CLAUDE.md` |
| linha 148 | Tailwind only — sem CSS inline, sem styled-components. | `CLAUDE.md` |
| linha 149 | Tailwind 4 é CSS-first: não existe `tailwind.config.ts`. Novos design tokens (ex: cores de… | `CLAUDE.md` |
| linha 150 | Nomes de arquivo em kebab-case (`player-card.tsx`); componentes em PascalCase (`PlayerCard… | `CLAUDE.md` |
| linha 152 | 🔐 Environment Variables | `CLAUDE.md` |
| linha 153 | `NEXT_PUBLIC_*` apenas para chaves públicas do Supabase no client. | `CLAUDE.md` |
| linha 154 | Segredos (Supabase Service Role Key) apenas no servidor: Server Actions, Route Handlers e … | `CLAUDE.md` |
| linha 155 | `HF_SPACE_URL` e `HF_TOKEN` (servidor, opcionais): endereço do Space de recorte (`https://… | `setor-engenharia/conhecimento.md` |
| linha 156 | `REMOVE_BG_API_KEY` (servidor, opcional): chave do remove.bg para o recorte de fundo. **O … | `setor-engenharia/conhecimento.md` |
| linha 157 | Copiar `.env.example` para `.env.local` ao configurar o ambiente (o `.gitignore` ignora `.… | `CLAUDE.md` |
| linha 159 | 🔄 Workflow | `CLAUDE.md` |
| linha 160 | **Versão (versionamento semântico, `package.json` + tag `vX.Y.Z` no Git):** lançamento ofi… | `CLAUDE.md` |
| linha 161 | ALWAYS run `npm run type-check && npm run lint` após uma série de mudanças. | `CLAUDE.md` |
| linha 162 | Quando o Jest estiver configurado: rodar um teste por vez, não a suíte completa (`npm run … | `CLAUDE.md` |
| linha 163 | Branch naming: `feat/`, `fix/`, `chore/` + descrição em kebab-case. | `CLAUDE.md` |
| linha 164 | Commits em inglês, imperativo: "add player rating mutation". | `CLAUDE.md` |
| linha 166 | 🤝 Como trabalhar com o dono do app | `CLAUDE.md` |
| linha 167 | **Sempre em pt-BR** nas respostas, nos textos da UI e na documentação; só commits e nomes … | `CLAUDE.md` |
| linha 168 | **Ciclo de cada pedido:** implementar → `type-check`, `lint` e `build` → conferir a tela (… | reescrito (ver abaixo) |
| linha 169 | **Nunca commitar `.env.example` nem `.claude/settings.local.json`** (ficam modificados loc… | `CLAUDE.md` |
| linha 170 | **UI nova ou mudança visual grande:** antes de implementar, mandar uma **prévia visual** (… | `CLAUDE.md` |
| linha 171 | **Banco de produção** (migration, Storage, dados): pedir o ok antes de aplicar; o dry-run … | `CLAUDE.md` |
| linha 172 | **Projeto sem custos:** só planos gratuitos e modelos abertos; nada pago, nem barato por u… | `CLAUDE.md` |
| linha 173 | **Nunca imprimir nem pedir chaves secretas** no chat; ler `.env.local` só para saber se a … | `CLAUDE.md` |
| linha 174 | **Sessão na nuvem** (sem WSL, sem o login do CLI do Supabase e da Vercel desta máquina): `… | `CLAUDE.md` |
| linha 176 | 🗺️ Próximos passos (combinados com o dono do app) | `CLAUDE.md` |
| linha 177 | **Revisão geral de UI/UX e textos (2026-11-04, dono do app: "pente fino", sem mexer em fun… | `setor-interface/conhecimento.md` |
| linha 178 | **Calendário de eventos e cartas futuras:** `docs/calendario-eventos.md` é a memória desse… | `setor-cartas/conhecimento.md` |
| linha 179 | Fechamento automático da rodada 24h depois do jogo. | `setor-rodada/conhecimento.md` |
| linha 180 | **Notificações push (feitas em 2026-11-28):** cada um ativa em Eu → "Notificações" (`PushC… | `setor-engenharia/conhecimento.md` |
| linha 181 | Animação de revelação do OVR ao fechar a rodada: em parte feita na "Sua rodada" do pacote … | `setor-rodada/conhecimento.md` |
| linha 182 | Loja: liberar itens novos por nível e por evento temático; foto especial ou dinâmica por c… | `setor-economia/conhecimento.md` |
| linha 183 | Cada novidade nova do app ganha um slide no `NewsSlider` da home. | `setor-interface/conhecimento.md` |
| linha 184 | **Roteiro de gols (combinado em 2026-11-03, passo a passo, sem virar "salada de informaçõe… | `setor-rodada/conhecimento.md` |
| linha 185 | **Projeto futuro (anotado em 2026-11-03, "ainda muito cru" para entrar agora): linha do te… | `setor-interface/conhecimento.md` |
| linha 186 | **Ideias novas do dono do app (anotadas em 2026-11-09, ainda sem design nem regra):** 1) *… | `setor-economia/conhecimento.md` |
| linha 187 | Cartas premium ou temas de evento novos seguem as regras do design-system (sem `filter`/`m… | `setor-cartas/conhecimento.md` |
| linha 189 | ⚠️ Common Gotchas (Next 16) | `CLAUDE.md` |
| linha 190 | `middleware.ts` virou `proxy.ts`: fica na raiz (mesmo nível de `app/`), exporta `function … | `CLAUDE.md` |
| linha 191 | `params`, `searchParams`, `cookies()` e `headers()` são Promises: sempre `await`. Tipar pá… | `CLAUDE.md` |
| linha 192 | `revalidatePath()` e `revalidateTag()` só funcionam em Server Actions/Route Handlers; `upd… | `CLAUDE.md` |
| linha 193 | Supabase no server: `@supabase/ssr` com `createServerClient` (cookies via `await cookies()… | `CLAUDE.md` |
| linha 194 | Imagens externas (ex: fotos de perfil no Supabase Storage) precisam de `images.remotePatte… | `CLAUDE.md` |
| linha 195 | **Recorte de fundo, decisão do dono do app (2026-10-19): nada pago.** Ordem: Space ZeroGPU… | `setor-engenharia/conhecimento.md` |
| linha 196 | **`onnxruntime-node` (recorte no servidor):** o `.npmrc` pula o download do CUDA (`onnxrun… | `setor-engenharia/conhecimento.md` |
| linha 197 | **Bug visual só no iPhone:** reproduza no WebKit do Playwright (motor do Safari). No Ubunt… | `CLAUDE.md` |
| linha 198 | Editando de fora do WSL, o `next dev` às vezes continua servindo o `globals.css` antigo (c… | `CLAUDE.md` |
| linha 200 | 💰 Economia de contexto | `CLAUDE.md` |
| linha 201 | Antes de ler um arquivo inteiro, procure com grep e leia apenas o que precisar. | `CLAUDE.md` |
| linha 202 | Para explorar o projeto, use um subagente e traga apenas o resumo. | `CLAUDE.md` |
| linha 203 | Mostre o diff, não o arquivo completo. | `CLAUDE.md` |
| linha 204 | Não repita o que já decidimos nesta sessão. | `CLAUDE.md` |
| linha 205 | Se mudarmos de tarefa, proponha /compact ou uma nova sessão. | `CLAUDE.md` |
| linha 206 | Respostas curtas por padrão. | `CLAUDE.md` |

## Do `design-system.md`

| Origem | Começo do trecho | Destino |
|---|---|---|
| linha 1 | Design System - Cancha Club | `design-system.md` |
| linha 3 | Decisões visuais e de UX do projeto. Os tokens ficam no `app/globals.css`; este arquivo ex… | `design-system.md` |
| linha 5 | 🎨 Direção visual | `design-system.md` |
| linha 7 | **Só tema escuro.** Os valores escuros ficam direto em `:root`, e o `<html>` leva `class="… | `design-system.md` |
| linha 8 | **Fundo** quase preto com leve tom verde-gramado (`--background`, `--card`). | `design-system.md` |
| linha 9 | **Acento principal verde-lima** (`--primary`): CTAs, progresso, foco, slider ativo. Não us… | `design-system.md` |
| linha 10 | **Cores de raridade são o único elemento "brilhante/metálico" da UI.** Fora das cartas, a … | `design-system.md` |
| linha 11 | `--success` (▲ OVR subiu) e `--destructive` (▼ OVR caiu). | `design-system.md` |
| linha 13 | 📲 Marca, logo e ícone do app | `setor-marketing/conhecimento.md` |
| linha 15 | **Marca "Quadra vazada" (aprovada pelo dono do app em 2026-10-24, depois de várias rodadas… | `setor-marketing/conhecimento.md` |
| linha 16 | **Descartados no caminho** (para não repetir): o "P"/"C" de fonte no escudo, o logotipo só… | `setor-marketing/conhecimento.md` |
| linha 17 | **Ícone do PWA:** `app/icon.svg` (fundo `#0b130f` e a marca no centro), a fonte dos PNGs; … | `setor-marketing/conhecimento.md` |
| linha 18 | **Moeda:** **CanchaCoins**, sigla **CC**. | `setor-marketing/conhecimento.md` |
| linha 20 | 🧰 Base de usabilidade (Fase 1 da revisão geral, 2026-11-04) | `design-system.md` |
| linha 22 | Resultado da revisão crítica de UI/UX e de textos (relatórios por tela e prioridades nas c… | `design-system.md` |
| linha 23 | **Toque de 44 px no celular:** `Button` tem `h-11` (default, lg e icon), `h-10` (sm) e `h-… | `design-system.md` |
| linha 24 | **Piso de 12 px** em texto que o usuário precisa ler (`text-xs`); nada de `text-[10px]`/`[… | `design-system.md` |
| linha 25 | **Globais no `globals.css`:** anel de foco visível, `prefers-reduced-motion` (animações e … | `design-system.md` |
| linha 26 | **Erros de ação:** nunca técnicos (chave, "inválido", "servidor"); o detalhe vai para `con… | `design-system.md` |
| linha 27 | **Vocabulário:** nota (o que se dá ao colega; "voto" só no Gol da Rodada), carta (nunca "c… | `design-system.md` |
| linha 28 | **Ainda não feito (fases seguintes):** Home com um cartão "Agora" e Placar unificado, barr… | `design-system.md` |
| linha 30 | 🔤 Tipografia | `design-system.md` |
| linha 32 | `font-display` (Barlow Condensed 600/700/800): OVR, apelidos, siglas de atributo, títulos … | `design-system.md` |
| linha 33 | `font-sans` (Geist): texto corrido, labels, botões. | `design-system.md` |
| linha 34 | Números de OVR/atributos sempre com `tabular-nums`. | `design-system.md` |
| linha 36 | 🃏 Carta com identidade própria (`components/cancha-card.tsx`, versão 2.0.0) | `setor-cartas/conhecimento.md` |
| linha 38 | Desde 2026-10-29 todas as cartas usam a `CanchaCard` (o `PlayerCard` a chama). As seções "… | `setor-cartas/conhecimento.md` |
| linha 40 | **Formato:** retangular 5:7, cantos arredondados (`rounded-[9%/6.5%]`), janela de dentro t… | `setor-cartas/conhecimento.md` |
| linha 41 | **Estatísticas** (`lib/card-stats.ts`): linha Ataque (VEL+CHU), Criação (PAS+DRI) e Defesa… | `setor-cartas/conhecimento.md` |
| linha 42 | **Patentes** (`lib/card-rank.ts`): Peneira (sem OVR), Base, Profissional, Seleção e Lenda,… | `setor-cartas/conhecimento.md` |
| linha 43 | **Roupas** (`ROUPAS` no componente): fundo em imagem (`public/cartas/fundos/`), cores das … | `setor-cartas/conhecimento.md` |
| linha 44 | **Sombra atrás da foto (aprovada pelo dono do app em 2026-10-29, "A · Halo escuro"):** em … | `setor-cartas/conhecimento.md` |
| linha 45 | **Carta padrão:** grafite fosco, sem brilho, moldura **fina de metal polido** (`METAL_FRAM… | `setor-cartas/conhecimento.md` |
| linha 46 | **Lenda do Trovão, versão 5 (2026-11-02, em camadas do Gemini; aprovada pelo dono do app; … | `setor-cartas/conhecimento.md` |
| linha 47 | **Lenda do Trovão** (carta de prestígio **do evento Toró**, na seção Evento da Loja, **nív… | `setor-cartas/conhecimento.md` |
| linha 48 | **Moldura fina com louros e gemas (Rubi e Ícone, 2026-11-05, aprovada pelo dono do app):**… | `setor-cartas/conhecimento.md` |
| linha 49 | **Cartas de Natal de dezembro de 2026 (2026-11-05, GUARDADAS, ainda não ligadas; decisão d… | `setor-cartas/conhecimento.md` |
| linha 50 | **Destino (2026-11-05, evento "Destino" da Loja de dezembro, carta de prestígio, nível 5 e… | `setor-cartas/conhecimento.md` |
| linha 51 | **Destino com runas flutuantes (2026-11-05, experimento pedido pelo dono do app):** campo … | `setor-cartas/conhecimento.md` |
| linha 52 | **Voltagem e Maré (2026-11-05, GUARDADAS, fora da Loja e sem entrada em `CARD_SKINS`):** V… | `setor-cartas/conhecimento.md` |
| linha 53 | **Skins premium com cristais (aprovadas pelo dono do app em 2026-11-01; Esmeralda, Safira,… | `setor-cartas/conhecimento.md` |
| linha 54 | **Ícone (2026-11-01, mesmo caminho, outra arte do Gemini):** mármore branco-creme com veio… | `setor-cartas/conhecimento.md` |
| linha 55 | **Nuvem carregada (2026-11-01, tema criado do zero no Gemini, sem referência do FIFA, apro… | `setor-cartas/conhecimento.md` |
| linha 56 | **Relâmpago (2026-11-01, refeito com a arte dourada do Gemini; "o melhor design até aqui",… | `setor-cartas/conhecimento.md` |
| linha 57 | **Toró (novembro de 2026; chave `temporal`; aprovado pelo dono do app em 2026-10-30, ligad… | `setor-cartas/conhecimento.md` |
| linha 58 | **Halloween:** Lobisomem em neon azul-luar com **garras nas laterais e presas na base**; V… | `setor-cartas/conhecimento.md` |
| linha 59 | **Melhor Jogador (enfeite aprovado pelo dono do app em 2026-10-29):** estrela acesa no top… | `setor-cartas/conhecimento.md` |
| linha 60 | **Destaques (Atacante, Criativo, Defensor, Goleiro, Gol da Rodada, Goleador) fora do Hallo… | `setor-cartas/conhecimento.md` |
| linha 61 | **Melhor Jogador, versão em camadas (2026-11-02, fora de evento e no Toró; aprovada pelo d… | `setor-cartas/conhecimento.md` |
| linha 62 | **Prêmios:** Melhor Jogador com a taça ao lado do jogador nos eventos e, fora deles, o **s… | `setor-cartas/conhecimento.md` |
| linha 63 | **Time do Mês a partir de novembro de 2026:** os 5 primeiros do ranking de pontos do mês (… | `setor-cartas/conhecimento.md` |
| linha 64 | **Campeão do Mês (2026-11-02, arte do dono do app no Gemini, uma imagem só; a carta de que… | `setor-cartas/conhecimento.md` |
| linha 65 | **Time do Mês (2026-11-04, a arte do dono do app no Gemini; as versões de 2026-11-02 com p… | `setor-cartas/conhecimento.md` |
| linha 66 | **Brilho e enfeite do neon num SVG ao lado da carta** (`NeonOverlay`, 2026-10-29): o halo … | `setor-cartas/conhecimento.md` |
| linha 67 | **Cartas já ganhas não mudam de desenho** (pedido do dono do app em 2026-10-31): Time do M… | `setor-cartas/conhecimento.md` |
| linha 68 | **Carta de neon** (skins, prêmios, Time do Mês e Bola Murcha, com ou sem enfeite) ocupa os… | `setor-cartas/conhecimento.md` |
| linha 69 | **Tamanho (pedido do dono do app em 2026-10-29: as cartas são o foco do jogo):** cartas gr… | `setor-cartas/conhecimento.md` |
| linha 70 | **Espaçamento:** grades de cartas usam vão que acompanha a tela (`clamp(...)`), e o campo … | `setor-cartas/conhecimento.md` |
| linha 72 | 🎴 Raridade das skins de pacote (2026-11-08) | `setor-cartas/conhecimento.md` |
| linha 74 | **O que faz uma carta ser lendária (esclarecido pelo dono do app em 2026-11-10):** são os … | `setor-cartas/conhecimento.md` |
| linha 76 | cada nível acrescenta algo que o anterior não tem. **Comum:** borda simples (fio ou tubo) … | `setor-cartas/conhecimento.md` |
| linha 78 | 🃏 Carta do jogador (desenho antigo, `LegacyPlayerCard`) | `setor-cartas/conhecimento.md` |
| linha 80 | **Dois tipos de carta:** | `setor-cartas/conhecimento.md` |
| linha 81 | **Carta base** (desempenho contínuo): uma por jogador, OVR e atributos mudam a cada rodada… | `setor-cartas/conhecimento.md` |
| linha 82 | **Cartas especiais** (colecionáveis): ganhas por voto na rodada; foto congelada que nunca … | `setor-cartas/conhecimento.md` |
| linha 83 | **Faixas da carta base pelo OVR (0–99)**, em `lib/card-tier.ts`: | `setor-cartas/conhecimento.md` |
| linha 84 | Bronze `< 65` · Prata `65–74` · Ouro `75–84` · **Ouro Raro** `85+` (ouro mais intenso e br… | `setor-cartas/conhecimento.md` |
| linha 85 | Os limites serão calibrados com dados reais; mude só as constantes. | `setor-cartas/conhecimento.md` |
| linha 86 | Preto e dourado é **exclusivo do Craque da Rodada** (como o TOTW da EA); a carta base nunc… | `setor-cartas/conhecimento.md` |
| linha 87 | **Tokens:** `--rarity-<faixa>-frame` (moldura), `--rarity-<faixa>-from`/`-to` (gradiente d… | `setor-cartas/conhecimento.md` |
| linha 88 | **Formato:** escudo estilo FUT (cantos de cima recortados, ponta embaixo), via `<clipPath>… | `setor-cartas/conhecimento.md` |
| linha 89 | **Conteúdo (fiel às referências FUT):** OVR (`21cqw`, reduzido a ~85% a pedido do dono do … | `setor-cartas/conhecimento.md` |
| linha 90 | **A carta escala pela largura** (`@container` + unidades `cqw`). Os tamanhos saem da prop … | `setor-cartas/conhecimento.md` |
| linha 91 | **Linha (FIX / ALA / PIV):** `VEL · CHU · PAS · DRI · DEF · FIS` | `setor-cartas/conhecimento.md` |
| linha 92 | **Goleiro (GOL):** `REF · ELA · POS · SAI · REP · PÉS` | `setor-cartas/conhecimento.md` |
| linha 93 | Mesma moldura, mesmas faixas, mesmo layout; só mudam as siglas e a posição. | `setor-cartas/conhecimento.md` |
| linha 94 | Goleiro é **papel do jogador** (fixo): cada pessoa tem uma única carta. | `setor-cartas/conhecimento.md` |
| linha 95 | Em listas, o OVR aparece como `OvrBadge` (cor da faixa); variação da rodada como `OvrDelta… | `setor-cartas/conhecimento.md` |
| linha 97 | 💎 Cartas da Loja e nível (`PremiumPlayerCard`, `LevelSeal`) | `setor-cartas/conhecimento.md` |
| linha 99 | **Selo de nível:** hexágono pequeno dentro da ponta de baixo da carta base (na cor da mold… | `setor-cartas/conhecimento.md` |
| linha 100 | **Cartas premium (aprovadas pelo dono do app, "rascunho 4"):** estilo TOTY sóbrio: moldura… | `setor-cartas/conhecimento.md` |
| linha 101 | **Tormenta (2026-11-09, lendária de dezembro, nível 5, 600 CC, evento "Destino" da Loja):*… | `setor-cartas/conhecimento.md` |
| linha 102 | **Épicas de dezembro (2026-11-12, aprovadas pelo dono do app; só de pacote, evento Destino… | `setor-cartas/conhecimento.md` |
| linha 103 | **Embuste (2026-11-09, lendária de dezembro, nível 5, 600 CC, evento "Destino" da Loja):**… | `setor-cartas/conhecimento.md` |
| linha 104 | **Cartas de evento (Halloween 2026, aprovadas pelo dono do app):** o mesmo desenho premium… | `setor-cartas/conhecimento.md` |
| linha 105 | **Cores de clube e tema Brasileirão:** saíram em 2026-10-29 (decisão do dono do app: novem… | `setor-cartas/conhecimento.md` |
| linha 106 | **Black Friday (Loja):** faixa preta "Black Friday · -30%" no topo, preço de tabela riscad… | `setor-economia/conhecimento.md` |
| linha 107 | **Slide da Loja no `NewsSlider` durante o evento (2026-11-02, pedido do dono do app):** a … | `setor-economia/conhecimento.md` |
| linha 108 | **Cartas de vitrine mostram só o design (`ShowcaseCard` em `components/showcase-card.tsx`,… | `setor-cartas/conhecimento.md` |
| linha 109 | **Borda no metal da faixa (aprovado pelo dono do app em 2026-10-23):** em toda carta da Lo… | `setor-cartas/conhecimento.md` |
| linha 110 | **Carta comprada substitui a padrão em todo lugar** (ranking, mesa tática, perfil, elenco)… | `setor-cartas/conhecimento.md` |
| linha 111 | **Loja (`/loja`, botão "Loja" da navegação):** saldo de CanchaCoins (`CoinPill`), barra de… | `setor-economia/conhecimento.md` |
| linha 112 | **Prêmio de primeiro login (home):** diálogo uma vez por jogador: moedas em círculo âmbar,… | `setor-economia/conhecimento.md` |
| linha 113 | **Perfil:** barra "Nível N" com XP até o próximo (`LevelProgressBar`), antes de "Próxima f… | `setor-economia/conhecimento.md` |
| linha 115 | 🏆 Cartas especiais (colecionáveis) | `setor-cartas/conhecimento.md` |
| linha 117 | **Carta-base dos prêmios individuais (aprovada pelo dono do app em 2026-11-09, no lugar do… | `setor-cartas/conhecimento.md` |
| linha 119 | **Prêmios (`types/award.ts`, aprovados pelo dono do app em 2026-10-20):** por voto, nesta … | `setor-rodada/conhecimento.md` |
| linha 120 | **Time do Mês (visual aprovado pelo dono do app em 2026-10-21, arte dele):** formato padrã… | `setor-cartas/conhecimento.md` |
| linha 121 | **Como se ganha (decisão do dono do app em 2026-10-21: "menos votação, menos maçante"):** … | `setor-rodada/conhecimento.md` |
| linha 122 | **O que a carta mostra:** foto congelada do jogador no dia (OVR e atributos de todas as ro… | `setor-rodada/conhecimento.md` |
| linha 123 | **Só 4 visuais de carta especial (aprovado pelo dono do app em 2026-10-21, "um design para… | `setor-cartas/conhecimento.md` |
| linha 124 | **Visual (`PlayerCard` com `award`):** ícone do prêmio sob a posição e "PRÊMIO · R<rodada>… | `setor-cartas/conhecimento.md` |
| linha 125 | **Temas sazonais (`lib/card-themes.ts`):** pelo calendário da data do jogo (outubro = Hall… | `setor-cartas/conhecimento.md` |
| linha 126 | **Prévia:** `PlayerCard` com `award` sem `round` é prévia (rodapé sem "R<rodada>"); o bônu… | `setor-cartas/conhecimento.md` |
| linha 127 | **Pacote e campinhos no tema do evento** (pedido do dono do app em 2026-10-31): pelo tema … | `setor-cartas/conhecimento.md` |
| linha 128 | **Revelação (`/rodadas/[matchId]/vencedores`, aprovada pelo dono do app):** ao fechar a ro… | `setor-rodada/conhecimento.md` |
| linha 129 | **Compartilhar nos stories (aprovado pelo dono do app em 2026-10-20):** só o dono da carta… | `setor-cartas/conhecimento.md` |
| linha 130 | **Onde aparecem:** home (cartas da última rodada fechada), "Rodadas" (ganhadores por rodad… | `setor-cartas/conhecimento.md` |
| linha 132 | 🧮 OVR (`lib/ovr.ts`) | `setor-rodada/conhecimento.md` |
| linha 134 | **Atualização de 2026-11-08 (vale sobre o resto desta seção):** o OVR da carta é a **média… | `setor-rodada/conhecimento.md` |
| linha 136 | **OVR = média das 2 maiores das 3 estatísticas da carta** (decisão do dono do app em 2026-… | `setor-rodada/conhecimento.md` |
| linha 137 | **Média aparada, como na Street League (decisão do dono do app em 2026-10-23):** em cada r… | `setor-rodada/conhecimento.md` |
| linha 138 | Cada atributo da carta = média daquele atributo nas avaliações que contam. | `setor-rodada/conhecimento.md` |
| linha 139 | Escala: notas 1–10 × 10 → carta 0–99 (teto 99). | `setor-rodada/conhecimento.md` |
| linha 140 | Só rodadas **fechadas** contam; notas de rodada aberta não mexem no OVR. | `setor-rodada/conhecimento.md` |
| linha 141 | Sem avaliações → OVR `null` (carta mostra "–"). | `setor-rodada/conhecimento.md` |
| linha 142 | O OVR de goleiro nunca é comparado/somado com o de linha (rankings separados). | `setor-rodada/conhecimento.md` |
| linha 144 | 🏠 Telas | `setor-interface/conhecimento.md` |
| linha 146 | **Home reorganizada (Fase 2 da revisão, 2026-11-04, aprovada pelo dono do app):** a ordem … | `setor-interface/conhecimento.md` |
| linha 147 | **Fase 3 da revisão (2026-11-04, aprovada pelo dono do app):** (1) **barra de baixo do cel… | `setor-interface/conhecimento.md` |
| linha 148 | **Fase 4 da revisão (2026-11-04, aprovada pelo dono do app):** (1) **Telas de erro em pt-B… | `setor-interface/conhecimento.md` |
| linha 149 | **Apresentação (visitante sem login em `/`, 2026-11-28):** coluna única de até `max-w-xl`,… | `setor-marketing/conhecimento.md` |
| linha 150 | **Home (`/`):** nome da pelada + "Fala, <apelido>", aviso de avaliação pendente, **slider … | `setor-interface/conhecimento.md` |
| linha 151 | **Navegação (`MainNav` em `components/main-nav.tsx`, aprovada pelo dono do app em 2026-10-… | `setor-interface/conhecimento.md` |
| linha 152 | **Cabeçalho (`AppHeader`):** no celular, o logo e, no outro canto, o selo de nível (a nave… | `setor-interface/conhecimento.md` |
| linha 153 | **Senha:** sem troca obrigatória. O jogador entra com a senha gerada e, se quiser, troca e… | `setor-interface/conhecimento.md` |
| linha 154 | **Cadastrar jogador (em `/elenco`):** nome, apelido, posição e **usuário** (sugerido do ap… | `setor-interface/conhecimento.md` |
| linha 155 | **Atleta: duas páginas com abas** (`AthleteTabs`, segmentado de largura total: "Estatístic… | `setor-interface/conhecimento.md` |
| linha 156 | **Estatísticas (`/jogadores/[id]`, carta vigente):** carta + resumo, aviso de pendência (s… | `setor-interface/conhecimento.md` |
| linha 157 | **Coleção (`/jogadores/[id]/colecao`):** cabeçalho (total + 3 blocos por prêmio, ícone em … | `setor-interface/conhecimento.md` |
| linha 158 | **Entrar (`/entrar`):** campo "Usuário" (aceita também e-mail das contas antigas) e senha;… | `setor-interface/conhecimento.md` |
| linha 159 | **Criar pelada (`/bem-vindo`):** só o organizador, uma vez: nome da pelada, seus dados e s… | `setor-interface/conhecimento.md` |
| linha 160 | **Rodadas (`/rodadas`, atração principal):** cabeçalho com nome da pelada, título "Rodadas… | `setor-rodada/conhecimento.md` |
| linha 161 | **Eu (`/eu`, a própria conta; aprovada pelo dono do app em 2026-10-22):** cabeçalho com o … | `setor-interface/conhecimento.md` |
| linha 162 | **Elenco (`/elenco`, só o Administrador; decisão do dono do app em 2026-10-22):** quem não… | `setor-interface/conhecimento.md` |
| linha 163 | **Sem rolagem lateral da página no celular.** Grid de layout sempre com `grid-cols-1` (ou … | `setor-interface/conhecimento.md` |
| linha 164 | Superfícies: `rounded-xl border bg-card p-4`; títulos de seção em `font-display` caixa alt… | `setor-interface/conhecimento.md` |
| linha 166 | 📸 Foto do jogador | `setor-interface/conhecimento.md` |
| linha 168 | **Implementado** (`PlayerPhotoUploader`: card "Sua foto" em `/eu` para cada um e "Gerencia… | `setor-interface/conhecimento.md` |
| linha 169 | 1. Jogador escolhe a foto ("Escolher foto"/"Trocar foto"; "Tirar foto" volta às iniciais). | `setor-interface/conhecimento.md` |
| linha 170 | 2. **Máscara da pessoa (`lib/photo-cutout.ts`):** primeiro pelo **servidor** (action `segm… | `setor-interface/conhecimento.md` |
| linha 171 | **Enquadramento "modelo C"** (escolhido pelo dono do app em 2026-10-19 entre 4 variantes c… | `setor-interface/conhecimento.md` |
| linha 172 | **Borda:** a máscara encolhe ~3px (`erode`, 0,22% do lado maior) e passa pela curva 0,45–0… | `setor-interface/conhecimento.md` |
| linha 173 | 3. Prévia já dentro da carta, **só com a foto sem fundo** → "Usar foto" (decisão do dono d… | `setor-interface/conhecimento.md` |
| linha 174 | 4. Storage guarda o **recorte (WebP com transparência, o que a carta usa)** e a **original… | `setor-interface/conhecimento.md` |
| linha 175 | **Sem filtro de cor na foto (removido em 2026-10-19):** a camada na cor da moldura (`Photo… | `setor-interface/conhecimento.md` |
| linha 176 | **Sombra atrás da foto (aprovada pelo dono do app em 2026-10-21, intensidade "B · média", … | `setor-interface/conhecimento.md` |
| linha 177 | Na carta (degradês em `PHOTO_FADES` de `lib/photo-fades.ts`, os mesmos na foto e no filtro… | `setor-interface/conhecimento.md` |
| linha 178 | **Hoje (sem upload no app):** a foto é recortada fora (rosto/busto, proporção ~0,87, WebP … | `setor-interface/conhecimento.md` |
| linha 180 | 🧩 Mesa tática — `/rodadas/[matchId]` | `setor-rodada/conhecimento.md` |
| linha 182 | A tela da partida, estilo squad builder do EA FC. **Abre sozinha depois de "Criar rodada"*… | `setor-rodada/conhecimento.md` |
| linha 184 | **Cenário do evento (pedido do dono do app em 2026-10-30, na pegada do squad temático do E… | `setor-rodada/conhecimento.md` |
| linha 185 | **Dois campos, um por time** ("Time Branco" / "Time Preto", bolinha da cor, titulares e mé… | `setor-rodada/conhecimento.md` |
| linha 186 | **Cartas completas** (`PlayerCard size="fill"`) no esquema **1-2-1 do futsal**: pivô no to… | `setor-rodada/conhecimento.md` |
| linha 187 | **Reservas** numa fileira tracejada abaixo do campo ("Reservas · N"), cartas menores (4 po… | `setor-rodada/conhecimento.md` |
| linha 188 | **Selo na base de cada carta:** "+ Avaliar" (nada dado) → "N/6" (parcial) → "✓ 7,5" (lima,… | `setor-rodada/conhecimento.md` |
| linha 189 | **Avaliar na mesa:** tocar na carta abre uma folha por baixo (`Sheet`) com a carta pequena… | `setor-rodada/conhecimento.md` |
| linha 190 | **"Jogou no gol" (aprovado pelo dono do app em 2026-10-23):** para o organizador, com a ro… | `setor-rodada/conhecimento.md` |
| linha 191 | **Sem avaliação possível** (rodada fechada, não jogou, já enviou): as cartas viram links p… | `setor-rodada/conhecimento.md` |
| linha 193 | ⚽ Gols confirmados (2026-11-01) | `setor-rodada/conhecimento.md` |
| linha 195 | **Etapa dos gols antes das notas:** a primeira tela da votação é "Quantos gols você fez?" … | `setor-rodada/conhecimento.md` |
| linha 196 | **Gols junto com as notas (2026-11-28, vale sobre os dois itens abaixo):** sem etapas nem … | `setor-rodada/conhecimento.md` |
| linha 197 | **Conferir os gols (Etapa 1 de 2, 2026-11-04, no lugar de "Confirmar na nota"):** depois q… | `setor-rodada/conhecimento.md` |
| linha 198 | **Punição de quem não vota (2026-11-28, aprovada pelo dono do app):** o vermelho (`destruc… | `setor-rodada/conhecimento.md` |
| linha 199 | **Mesa tática:** card "Seus gols: N · X de 3 confirmações · Corrigir" (`RoundGoals`), pain… | `setor-rodada/conhecimento.md` |
| linha 200 | **Goleador da Rodada:** visual de destaque, ícone de bola, rodapé "Goleador" e o selo "N g… | `setor-rodada/conhecimento.md` |
| linha 201 | **Home, "Artilharia" (2026-11-03):** logo abaixo do ranking de pontos, abas do mês e de to… | `setor-rodada/conhecimento.md` |
| linha 202 | **Atleta, "Gols num jogo só" (2026-11-03, no bloco de Gols):** quatro bolas de futebol igu… | `setor-rodada/conhecimento.md` |
| linha 203 | **Atleta:** bloco "Gols" em destaque, logo depois dos 4 destaques (total grande com a bola… | `setor-rodada/conhecimento.md` |
| linha 205 | 📱 Tela de notas (vestiário, mobile) — `/avaliar/[matchId]` | `setor-rodada/conhecimento.md` |
| linha 207 | **Desde as rodadas de 2026-11-02 (decisão do dono do app em 2026-11-02): 3 sliders em vez … | `setor-rodada/conhecimento.md` |
| linha 209 | Implementada em `app/avaliar/[matchId]/` (sem navbar). Aberta pelo botão "Avaliar" do avis… | `setor-rodada/conhecimento.md` |
| linha 212 | **Votação rápida (2026-11-28, aprovada pelo dono do app):** depois dos gols, a tela "Como … | `setor-rodada/conhecimento.md` |
| linha 213 | **Um jogador por vez**, sem autoavaliação. Progresso fixo no topo ("3/8"), botão "Próximo"… | `setor-rodada/conhecimento.md` |
| linha 214 | **Nota de 1 a 10 (inteiros)** por atributo, via **slider**: | `setor-rodada/conhecimento.md` |
| linha 215 | largura total, área de toque alta, snap de 1 em 1, número grande acima; | `setor-rodada/conhecimento.md` |
| linha 216 | começa **"apagado" mostrando "—"** até o primeiro toque; "Próximo" só libera com os 6 atri… | `setor-rodada/conhecimento.md` |
| linha 217 | vibração leve a cada passo (`navigator.vibrate`, só Android; no iOS é ignorado). | `setor-rodada/conhecimento.md` |
| linha 218 | Goleiro usa o mesmo componente com as siglas de goleiro. | `setor-rodada/conhecimento.md` |
| linha 220 | 🔄 Rodada e feedback de OVR | `setor-rodada/conhecimento.md` |
| linha 222 | **O organizador só fecha com pelo menos 5 envios completos** (decisão do dono do app em 20… | `setor-rodada/conhecimento.md` |
| linha 223 | Ao fechar: o OVR anima do antigo ao novo (▲ `success` / ▼ `destructive`); se a faixa mudar… | `setor-rodada/conhecimento.md` |
| linha 225 | 🎲 Draft (`draftMatch` em `lib/draft.ts`) | `setor-rodada/conhecimento.md` |
| linha 227 | **Sempre 2 times: Branco (1) e Preto (2)** (`lib/teams.ts`), cada um com **5 titulares** (… | `setor-rodada/conhecimento.md` |
| linha 228 | **Quem é titular é sorteado de verdade** (Fisher–Yates, justo para todos): 2 goleiros sort… | `setor-rodada/conhecimento.md` |
| linha 229 | Os 2 times de titulares são **equilibrados pelo OVR**: goleiros primeiro (um por time), a … | `setor-rodada/conhecimento.md` |
| linha 230 | **O excedente vira reservas, divididos igualmente entre Branco e Preto** (um a mais num do… | `setor-rodada/conhecimento.md` |
| linha 231 | No formulário: só "Sortear times"/"Sortear de novo", cards **Time Branco** e **Time Preto*… | `setor-rodada/conhecimento.md` |
| linha 233 | 🏷️ Mercado de skins (2026-11-09, telas aprovadas pelo dono do app) | `setor-economia/conhecimento.md` |
| linha 235 | **Barra de baixo:** 5 colunas iguais (`grid-cols-5`): Início, Rodadas, **Social** (nome cu… | `setor-economia/conhecimento.md` |
| linha 236 | **Loja \| Mercado:** troca segmentada no topo (`ShopTabs`), o botão da barra é um só. | `setor-economia/conhecimento.md` |
| linha 237 | **Mercado:** busca e um botão de ícone que abre e fecha os filtros (3 `<select>` de 44 px:… | `setor-economia/conhecimento.md` |
| linha 238 | **Folhas:** compra (carta, vendedor, saldo antes → depois em âmbar, "Comprar por N CC") e … | `setor-economia/conhecimento.md` |
| linha 239 | **Minhas cartas:** "Em uso" (lima), **Usar \| Vender** lado a lado, "No Mercado · N" em âm… | `setor-economia/conhecimento.md` |

## Trechos reescritos de propósito

### `CLAUDE.md`, linha 73

Texto original:

> **Design system:** todas as decisões visuais e de UX (tema, paleta, raridade, anatomia da carta, atributos de linha/goleiro, foto, tela de notas, Draft) estão em `.claude/rules/design-system.md` (carregado automaticamente). Leia antes de criar UI.

### `CLAUDE.md`, linha 168

Texto original:

> - **Ciclo de cada pedido:** implementar → `type-check`, `lint` e `build` → conferir a tela (no celular; bug só de iPhone no WebKit do Playwright) → atualizar este arquivo e o `.claude/rules/design-system.md` → perguntar **"Faço push direto na main?"**. Com o "push na main", commitar e mandar para a `main` **sem PR** (a Vercel publica a `main`); a branch de trabalho segue a `main`.

Motivo: os dois mandavam ler ou atualizar o `CLAUDE.md` e o `design-system.md` para qualquer decisão. Agora apontam para o setor de cada assunto.
