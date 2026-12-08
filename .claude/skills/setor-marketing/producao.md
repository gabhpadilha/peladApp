# Produção de posts e vídeos

Como montar e exportar o material do Cancha Club. Separado do `guia-de-marca.md` na faxina de 2026-12-06: o guia diz **como o material é**; este arquivo, **como fazer**. Leia o guia antes.

## Posts (kit de slides, 2026-11-30)

Todo post novo sai do kit, nunca montado à mão, para sair sempre igual.

- **Kit:** `app/auth/marca/_components/slide-kit.tsx` (`Slide`, `Eyebrow`, `Title` com `Hi` para a palavra em lima, `Body`, `Pill`, `BigMark`, `Gap`). Os objetos dos slides são os componentes reais do app (`CanchaCard`, `ShowcaseCard`, `PackCover`, ícones dos prêmios), com jogadores inventados.
- **Post novo:** um arquivo em `app/auth/marca/_posts/<AAAA-MM-tema>.tsx` (modelo: `primeiro-carrossel.tsx`) e uma linha em `_posts/index.ts`. O `slug` é o nome da pasta em `docs/marca/posts/`.
- **Ver:** `npm run dev` e abrir `/auth/marca` (só existe em desenvolvimento; em produção dá 404).
- **Exportar:** `node scripts/marca/render.mjs <slug>` (ou com o endereço, se o servidor não estiver na 3000). Sai em `docs/marca/posts/<slug>/render/slide-N.jpg`, em 2160 × 2700 (story: 2160 × 3840). Cartas com animação saem paradas.
- **Lugar da foto nas cartas de exemplo** (`noPhoto` da `CanchaCard`; decisão do dono em 2026-12-01: as iniciais de um nome inventado ficam estranhas): **silhueta** nos posts que explicam o app ("cada jogador vira carta") e **vazio** nos de prêmios e skins, em que a estrela é o design. No app, quem não tem foto continua com as iniciais.
- **Antes de mandar ao dono:** olhar todos os slides juntos (folha de contato) e conferir conteúdo que transborda (nada encosta no logo nem na borda de baixo) e acentos. Conferir também os cantos: o botão de desenvolvimento do Next (o "N" redondo) saía fotografado no canto de baixo até 2026-12-01; o exportador agora o esconde.
- **Legenda:** curta, no estilo das grandes marcas (anúncio, os fatos principais, a data e a assinatura "Cancha Club. O fantasy da sua pelada."). Entregue num bloco de código, com "⠀" (caractere invisível) nas linhas em branco: copiar da conversa e o próprio Instagram apagam linha vazia.
- Cada post publicado fica em `docs/marca/posts/AAAA-MM-<tema>/` com um `README.md` (o que tem em cada slide e o que ele ensinou).

## Vídeos (kit de vídeo, 2026-12-04)

Patch notes do mês, manifesto e "Como funciona" saem todos assim. Histórico de cada um em `decisoes.md`.

- **Kit:** `app/auth/marca/_components/video-kit.tsx` (`VideoStage`, `Scene`, `Reveal`, `Hide`, `Sequence`, `Tween`, `PhoneScale`); cada vídeo é um arquivo em `app/auth/marca/_videos/<slug>.tsx`, visto em `/auth/marca/video/<slug>` (só em desenvolvimento). As telas são os componentes reais do app, animados pela Web Animations API com tempo absoluto.
- **Exportar:** `node scripts/marca/render-video.mjs` pausa tudo e fotografa cada quadro no tempo exato: **30 fps, 1080 × 1920** (uns 4 min para 80 s). Gravar a tela em tempo real sai travado. **Abra o servidor por `localhost`, não `127.0.0.1`**: o Next bloqueia o JavaScript de desenvolvimento por outro endereço e os quadros saem vazios.
- **Formato:** o do guia (centralizado, logo em cima, áreas livres do story; serve de reels), na cor da marca ou com o clima do mês (chuva em novembro, neve em dezembro).
- **Arquivos:** a versão do site em 720 × 1280 e a capa em 540 × 960 (patch notes em `public/patch-notes/AAAA-MM.*`, manifesto em `public/apresentacao/`); o vídeo cheio fica em `docs/marca/videos/` (fora do Git, pesado).
- **Lições:** num `Scene` com muito conteúdo, todo bloco de altura fixa precisa de `shrink-0`, senão a coluna o encolhe e o texto de baixo sobe por cima da carta (aconteceu no "Como funciona" e no patch notes de dezembro); o primeiro quadro das prévias (`--stills`) pode sair vazio, mas o vídeo inteiro sai certo.
