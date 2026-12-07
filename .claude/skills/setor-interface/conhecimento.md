# Interface: conhecimento

O que vale hoje nas telas, conferido no código na faxina de 2026-12-06. Foto do jogador e recorte: `conhecimento-foto.md`. Histórico ("antes era…", variantes descartadas, texto original até 2026-11-30): `decisoes-arquivo-2026-12.md`. O que o dono recusou: `recusados.md`.
Decisão nova vai para `decisoes.md`; se ela mudar algo daqui, corrija aqui também.

## Navegação (`MainNav`, `components/main-nav.tsx`)

Uma navegação por aparelho, cada tela com uma função (dono do app, 2026-10-22: "tudo separadinho, sem mistura de funções").
- **Celular (abaixo de `sm`):** barra fixa no pé, **5 colunas iguais, as mesmas para todos**: Início, Rodadas, **Social** (rótulo curto da Comunidade, `/comunidade`, para o espaçamento ficar uniforme), Loja (com a bolinha de pacotes para abrir) e Eu. Ícone e nome em `text-xs`, item atual em lima. O **Elenco do Administrador mora em Eu → "Gerenciar elenco"**, e o botão Eu fica aceso em `/elenco`. Não há botão Carreira: Estatísticas e Coleção abrem pelos botões embaixo da carta na Home (`/carreira` ainda redireciona ao próprio perfil).
- **Computador:** os mesmos itens no cabeçalho, com o nome inteiro ("Comunidade"), e **Elenco** a mais, só para o Administrador. O "Eu" leva o `LevelBadge` (contorno da carta em lima que enche com o XP do nível, `Player.levelProgress`, número no meio; igual para todos).
- Usa `env(safe-area-inset-bottom)` (`viewportFit: "cover"` no layout); o `<body>` só reserva o espaço onde a barra aparece (`has-[[data-bottom-nav]]`). Fica fora do `<header>` (o cabeçalho está sem `backdrop-blur` desde 2026-12-03, mas mantenha fora).
- Na mesa tática, some só enquanto a barra "Votar e enviar" está na tela (`data-rate-bar` + regra no fim do `globals.css`).
- Enquanto a sessão carrega, entra a `MainNavPlaceholder`, que usa o que o aparelho já sabe (`sessionStorage` `peladapp_nav_owner`); sem isso o Elenco sumia e voltava a cada troca de página.

## Cabeçalho (`AppHeader`)

- Celular: logo num canto e, no outro, o selo de nível (só o número), que leva a `/eu`. Computador: logo + navegação. Fundo sólido (`bg-background`), sem desfoque.
- O selo aparece onde a página passa `currentPlayer` ao `AppHeader` (não aparece em Rodadas e Elenco). O `AppHeader` lê na sessão se é o Administrador (`getActiveMembership`).
- "Sair" fica em Eu.

## Home (`/`, `app/page.tsx`)

De cima para baixo (o que pede ação vem primeiro):
1. Nome da pelada e "Fala, <apelido>" (`text-xl`).
2. **"Agora"** (rótulo `text-xs` em lima; só aparece com algo a fazer): nota pendente, aviso dos vencedores (`WinnersBanner`: palco com cortina, botão **"Revelar os vencedores"**) e rodada em avaliação.
3. **Minha carta** (`MyCardSummary`): carta com o arco de insígnias, "Posição · Carta <faixa>", OVR com variação, Ranking/Jogos/Notas, os botões "Desempenho" e "Coleção N" e, embaixo, a linha dos **Objetivos do mês** (`GoalsCard` no `footer`).
4. **Slider de novidades** (`NewsSlider` + `NewsCarousel`, sem biblioteca, vão de 16 px, no celular só as bolinhas de 44 px, setas do `sm:` em diante). Ordem atual: capa do lançamento de pacotes (enquanto houver `packDrop`), patch notes do mês, bônus diário, promoção, ranking por pontos, evento do mês e Loja. O carrossel estica todos até o mais alto: slide novo precisa ser compacto.
5. **Placar** (`app/_components/scoreboard.tsx`): um cartão com a troca **Pontos | Gols | OVR**; Pontos e Gols têm Mês/Todos os tempos; OVR troca Linha | Goleiros; as listas ficam montadas, só uma visível.
- Sem rodada nenhuma: `EmptyState` "Ainda não rolou nenhuma rodada". O resumo da última rodada fica em Rodadas (desde 2026-12-01).
- Computador: esquerda = minha carta + novidades; direita = Placar (`lg:items-start`).
- **Regra de novidade:** novidade nova vai para os **patch notes do mês** (`lib/patch-notes.ts`, página `/novidades`); **slide novo só com o ok do dono**.

## Rodadas (`/rodadas`)

Título, "Criar rodada" (só organizador; painel de baixo `create-match-sheet.tsx`), o resumo da última rodada (`latest-round-card.tsx`: Melhor Jogador em destaque, leque com até 4 das outras e "Ver todos os destaques (N)") e a lista de rodadas.

## Atleta (Carreira)

- Duas páginas com abas (`AthleteTabs`): **Estatísticas** (`/jogadores/[id]`) e **Coleção N** (`/jogadores/[id]/colecao`).
- **Estatísticas:** carta (com o arco de insígnias) + aviso de pendência (só no próprio perfil) e a troca **Resumo | Gols | Histórico** (`athlete-sections.tsx`). Resumo = nível, "Próxima faixa", 4 destaques e "Estatísticas da carta" (radar `StatRadar` com a média da pelada tracejada, e as 3 estatísticas com o traço da média); Gols; Histórico = gráfico por rodada e tabela.
- **Coleção** (das insígnias): "Na sua carta" (até 3 no arco, vagas tracejadas, "Tirar"), filtros numa grade de 2 linhas, grupos **por mês do jogo** (os 2 mais recentes abertos, os outros fechados; só monta as cartas dos meses abertos). Vazia: insígnias bloqueadas com halo.

## Eu (`/eu`)

`MeHero` centralizado (carta até 240 px, apelido como título, "posição · Nível N · pelada", saldo de CanchaCoins; sem o título "EU") → **Minhas skins** (`#minhas-cartas`, carteira `CardWallet`: só "Minhas skins N", busca com mais de 9, filtros Todas + 4 raridades, skin em uso com nome lima e traço curto) → Sua foto → **Gestão** (Gerenciar elenco, Painel da plataforma) e **Conta** (Notificações, Você na Comunidade, Seu nome e apelido, Sua senha, Apagar minha conta), em `MenuList` → Sair da conta. O `<main>` leva `key` da conta.
- Senha: sem troca obrigatória; `/trocar-senha` redireciona para `/eu`.

## Elenco (`/elenco`, só o Administrador)

Quem não é Administrador vai para o Início. "Cadastrar jogador" (nome, apelido, posição, usuário sugerido do apelido; mostra usuário + senha uma vez e "Copiar mensagem para o WhatsApp", `AccessCard`) e a lista com OVR, `@usuário` e um botão **"Gerenciar"** por jogador: Foto, Editar dados, Tornar organizador, Redefinir senha, Desativar. "Desativados (N)" com "Reativar". Desativado vê `/conta-desativada`. Na UI é "Administrador", nunca "dono".

## Outras telas

- **Entrar (`/entrar`):** "Usuário" (aceita e-mail das contas antigas) e senha; "Peça acesso ao organizador da pelada".
- **Criar pelada (`/bem-vindo`):** só o 1º organizador, uma vez.
- **Erro e vazio:** `app/error.tsx`, `app/global-error.tsx` e `app/not-found.tsx` em pt-BR, sempre com a saída; `EmptyState`/`ErrorState` em `components/state-panels.tsx` para todo vazio novo. Sem `loading.tsx`: as páginas carregam atrás de `<Suspense>` com esqueleto próprio. Aspas retas em JSX quebram o lint: use «».

## Padrões de componente

- **Portas e ajustes:** `MenuList`/`MenuLink`/`MenuDisclosure` (`components/menu-list.tsx`), não cartão com título e frase.
- **Galerias de carta** (Minhas skins, Loja, Coleção): `CardGrid`/`CardGridTile`/`UniformCard` (`components/card-grid.tsx`); todas as cartas no mesmo tamanho visual; nada por cima da carta; ações num painel de baixo.
- **Insígnias na carta:** `CardWithBadges`; numa lista em que alguém tem insígnia, todas reservam a faixa do arco (`components/badge-arc.tsx`).
- Títulos em três níveis: tela (`text-xl`), seção (`SectionTitle`, `text-lg` caixa alta), evento (banners e slides). Superfícies `rounded-xl border bg-card p-4`; campos e botões principais `h-11 text-base`.
- **Sem rolagem lateral no celular:** grade sempre com `grid-cols-1` (ou `minmax(0,…)`).
- `SheetContent` de baixo com altura fixa: `data-[side=bottom]:h-[…]`.

## Regras de render (Android e iPhone)

- Nada de `backdrop-blur` em barra com animação dentro ou atrás.
- Efeito com muitas peças animadas atrás do conteúdo vai num `<canvas>` (ex.: `SnowCanvas`), não em vários elementos com `transform`.
- Nada de `repeating-*-gradient` com faixas abaixo de 1 px; textura fina vai em SVG.
- Na foto da carta: sem `mix-blend-mode`, sem máscara com `url(...)` da foto, sem `filter`/`drop-shadow` (detalhes em `conhecimento-foto.md`).

## Pendências

- Textos que faltam: Elenco ("Tornar organizador" → "Dar acesso de organizador" e as confirmações), o "Pular" da revelação dos vencedores (`winners-reveal.tsx`; nem sempre leva ao resumo), glossário nota/voto/carta nos textos restantes (slides, Loja, Carreira).
- **Projeto futuro (2026-11-03, "ainda muito cru"):** linha do tempo no radar das estatísticas do atleta, no estilo do SofaScore (seletor Geral, out. 2026…, comparando o mês com o geral). Os dados já existem; só vale com 3 ou 4 rodadas por mês; versão simples: "Geral" x "Último mês". Visual em `docs/calendario-eventos.md`.
