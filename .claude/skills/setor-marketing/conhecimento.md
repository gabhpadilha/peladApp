# Marca e marketing: conhecimento

O que vale hoje sobre nome, marca, patch notes e a página de apresentação (atualizado na faxina de 2026-12-06, conferido no código). Regras de todo material de fora (voz, vocabulário, cores, proibições): `guia-de-marca.md`. Como produzir posts e vídeos: `producao.md`. O que o dono recusou: `recusados.md`.
Decisão nova vai para `decisoes.md`; se ela mudar algo daqui, corrija aqui também.

## Nome

**Decisão do dono do app em 2026-10-24:** o app se chama **Cancha Club** (já existia outro "PeladApp"); logo = a marca "Quadra vazada" + "CANCHA" e "CLUB" em lima, em caixa alta (`BrandLogo`/`BrandMark` em `components/brand-logo.tsx`), moeda **CanchaCoins (CC)**. Ficaram com o nome antigo **de propósito**, porque o usuário não vê e trocar quebraria algo: o domínio técnico do login `peladapp.invalid` (`lib/username.ts`; trocar derruba o login de todas as contas), o cookie `peladapp_active_group`, a chave `peladapp_nav_owner`, as migrations e scripts SQL, o Space `peladapp-recorte` do Hugging Face, o nome do pacote, a pasta e o repositório.

## Marca, logo e ícone do app

- **Marca "Quadra vazada" (aprovada pelo dono do app em 2026-10-24, depois de várias rodadas de conceitos no estilo Paul Rand e de referências de marcas esportivas):** a **carta do app** (o mesmo formato das cartas) cheia em lima **é a quadra** vista de cima; as linhas são **recortadas** (vazadas: mostram o fundo): as duas áreas, a linha do meio entrando pela esquerda e o **círculo central aberto à direita, que vira o "c"**, com a marca do centro no miolo. Componente `BrandMark` (máscara real, cor = `currentColor`, lima por padrão) e `BrandLogo` (marca + **"CANCHA" claro e "CLUB" em lima, juntos, em `font-display` extrabold caixa alta**: pedido do dono do app no mesmo dia, depois de ver o cabeçalho com "cancha club" em minúsculas; `layout` "row" no cabeçalho e "stack" nas telas de entrar/conta desativada) em `components/brand-logo.tsx`. Em fundo lima (cartaz), a versão invertida: carta escura com as linhas em lima.
- Conceitos descartados no caminho e o Brasão (segunda opção, fora de uso): `recusados.md`.
- **Ícone do PWA:** `app/icon.svg` (fundo `#0b130f` e a marca no centro), a fonte dos PNGs; mudou, rode `node scripts/generate-pwa-icons.mjs`. O "maskable" do Android leva o desenho nos 80% do meio.
- **Moeda:** **CanchaCoins**, sigla **CC**.

## Patch notes no app

**2026-11-12, pedido do dono do app: "colocar os patch notes no site, evita ficar colocando tantos sliders na home"; publicado na 3.29.0.** Página `/novidades` (`app/novidades/`, componente `PatchMonthView`) com um bloco por mês (capa com **vídeo**, resumo, chips e seções numeradas, cada uma com a arte e o atalho para a tela). Conteúdo em `lib/patch-notes.ts` (`PATCH_NOTES`; mês novo = objeto novo no começo, vídeo em `public/patch-notes/AAAA-MM.mp4` com a capa `-poster.jpg`; as artes reaproveitam `news-guide.tsx`; o conjunto de skins de cada mês fica em `SETS`, `patch-notes-content.tsx`). O `proxy.ts` deixa passar `.mp4`.
- **Na Home:** o slide do último patch notes (capa do vídeo com play que abre num modal, `components/patch-video-modal.tsx`, e "Ler os patch notes") é o **primeiro**, ou o **segundo** enquanto houver lançamento de pacotes (`packDrop`), que abre o slider (decisão de 2026-12-04, `setor-interface`). Os slides de Pacotes, Raridade, Mercado e Objetivos viraram seções da página.
- **Regra:** novidade nova vai para os patch notes do mês; slide novo na Home só com o ok do dono.
- Como o vídeo é feito: `producao.md`.

## Página de apresentação (`/apresentacao`)

**2026-11-28, versão 3.44.0, aprovada pelo dono do app.** Quem não está logado e abre `/` (o link do Instagram e do bot) vê a apresentação no mesmo endereço (o `proxy.ts` reescreve para `/apresentacao`, rota pública; as outras rotas continuam mandando para `/entrar`); logado, segue o Início. Conteúdo em `app/apresentacao/_components/landing.tsx`:
- Topo "Sua pelada vira jogo" com o **vídeo manifesto** (abaixo), "Como funciona" em 3 passos e **sete seções** que separam o que confunde quem é de fora: **1 · Sua carta** (OVR das últimas 5 rodadas), **2 · Prêmios da rodada** (insígnias: vão para a Coleção e até 3 ficam em cima da carta), **3 · Skins** (carta padrão → Maré-Rei, como ganhar, as 4 raridades em 2 × 2 grandes para as peças 3D aparecerem), **4 · Objetivos do mês**, **5 · Mercado** (nomes de exemplo inventados), **6 · Competição** e **7 · Sempre tem novidade** (desde 2026-12-04: o cartão do último patch notes, lido de `LATEST_PATCH_NOTES`, troca sozinho a cada mês).
- **Plano: R$ 59,90/mês por pelada, não por jogador** ("dividido entre 15, uns R$ 4 para cada"; `PLAN_PRICE`), com "Fale com a gente no WhatsApp" (`wa.me` com mensagem pronta; número em `NEXT_PUBLIC_WHATSAPP`, só dígitos com 55, na Vercel; hoje o celular do dono; sem a variável, o botão abre o e-mail de contato). A contratação é por conversa: o dono cria a pelada no `/admin`.
- **Visual:** coluna única de até `max-w-xl`, cabeçalho fixo com o logo e "Entrar" (contorno). Seções com rótulo numerado em lima caixa alta (`text-xs tracking-widest`), título `font-display text-3xl` e frase curta; cartões `rounded-xl border bg-card`. Cartas de vitrine com `ShowcaseCard`; a carta de exemplo é a `CanchaCard` sem foto com "Seu apelido" e as iniciais "CC". Skins com peças 3D (desde 2026-12-04 elas aparecem em qualquer tamanho de carta) e a página com `overflow-x-clip` (os flutuantes passam da largura). O plano é o único cartão com borda lima de 2 px; anúncio do Mercado com o preço em âmbar.

## Vídeo manifesto

**2026-11-29, versão 3.45.0, aprovado pelo dono do app:** o porquê do app em 55 s, vertical, sem som; capa com play que abre num modal (`PatchVideoButton`); arquivos em `public/apresentacao/manifesto.mp4` e `manifesto-poster.jpg`. Roteiro: o problema (ninguém lembra quem jogou bem, o jogo acaba e ninguém guarda nada), a virada "E se a sua pelada virasse um jogo?", carta, nota, prêmios (no vídeo: Melhor Jogador, "Gol mais bonito", "Artilheiro"; ao refazer, use os nomes do guia, seção 6) e pacotes, eventos do mês ("Passou, não volta"), como a rodada vira pontos e o ranking, "motivo para não faltar, para jogar sério e para zoar no grupo" e o site, com o preço discreto. Segue as proibições do guia (seção 9).

## Pendências

- Série "Como funciona" (um vídeo curto por função): o do organizador saiu em 2026-12-04 (`docs/marca/videos/2026-12-como-funciona/`); falta o do sorteio.
- O trecho de cobrança nos Termos (revisar com a advogada, `setor-juridico`) e um número comercial próprio (o do bot do WhatsApp não serve: a API da Meta prende o número). Não conferido na faxina de 2026-12-06.
- No código, fora deste setor: o título da seção 2 da apresentação ainda diz "Prêmio vira carta de colecionador" (`landing.tsx`); pelo vocabulário, deveria falar em insígnia.
