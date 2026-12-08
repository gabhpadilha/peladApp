# Renders 3D (Blender) do Cancha Club

Animações e artes **pré-renderizadas** no Blender (módulo Python `bpy`, Cycles em CPU, denoise OpenImageDenoise). O app só toca o
vídeo ou mostra a imagem pronta; nada de 3D em tempo real no celular. Decisão do dono do app em 2026-11-10: aos poucos, as
animações e as artes de carta migram para renders do Blender (as artes entram pelo Gemini e viram textura/relevo de peças 3D).

## Como rodar
```bash
python3 -m venv bv && . bv/bin/activate && pip install bpy      # Blender 5.x como módulo (Python 3.13)
python cortina.py -- frames=62-160 rx=540 ry=960 samples=24 out=/tmp/saida
python revelacao-melhor-jogador.py -- frames=1-90 rx=540 ry=960 samples=20 out=/tmp/saida
ffmpeg -framerate 30 -i /tmp/saida/f_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 20 video.mp4
```
Argumentos: `frames` (lista `1,5,9` ou faixa `a-b`), `rx`/`ry` (resolução), `samples`, `out`. Teste rápido: `rx=270 ry=480 samples=10`.

## Os scripts
- `salao-premiacao.py` (2026-12-06): a noite inteira da revelação num salão só, sem emendas: entrada de cortina, 6 pedestais dos destaques,
  quadrinha do Time do Mês, canto frio da Bola Murcha, pedestal grande do Melhor Jogador e tablado do Campeão do Mês. A câmera anda na ordem
  da noite; cada trecho (`seg=`) começa no último quadro do anterior e termina numa pose quase parada. Substitui os vídeos separados.
- `cortina.py`: cortina de veludo (simulação de tecido, dobras, varal dourado, holofotes); os quadros 62 a 160 são a abertura. Os quadros 1 a 61
  só assentam a simulação e não se renderizam. Os vídeos saíram do app em 2026-12-08 (a cortina agora está no salão).
- `revelacao-melhor-jogador.py`: pedestal de mármore com aro dourado, piso molhado, holofote que acende com falha, névoa, poeira e fagulhas.
  A carta (foto + skin de cada jogador) entra por cima do vídeo, ao vivo, no clarão do quadro ~62.
- `bola-murcha.py`: zoeira da rodada (3 s, 90 quadros): bola de futsal velha, meio vazia e amassada (icosfera com gomos pentagonais
  em cor de vértice, amassado côncavo e rugas), entra quicando sem força, rola, desliza e para murcha sob uma lâmpada fria que
  tremelica; o preenchimento e a contraluz só iluminam a bola (light linking), para o piso sumir no escuro sem horizonte.
  ~16 s/quadro em 720x1280 com 24 amostras. Saída `public/revelacao/bola-murcha.*` (vídeos apagados em 2026-12-08: a noite usa o `salao-premiacao.py`).
- `pacote-palco.py`: palco da abertura do pacote de skins (2026-11-11): piso escuro espelhado, anel de metal no chão e o
  **círculo de luz** que acende na cor da raridade (branco comum, azul rara, roxo épica, dourado escuro lendária), holofote de
  cima, clarão no quadro 41 e fagulhas; câmera parada a partir do quadro 60, para a carta do app ficar presa ao círculo
  (`slots.json`: caixa da carta e pontos do círculo, em % do quadro). 100 quadros. **A cena é renderizada uma vez só, em
  camadas lineares** (`pass=base`, `pass=luz` com a luz da raridade em branco e `pass=extra` com as fagulhas a mais da
  lendária, tudo em EXR), e `pass=compose rarity=...` monta cada cor: base + cor × curva × luz, com a falha do anel e o
  clarão maior da lendária só na composição. Trocar uma cor ou a curva não pede render de novo. Saída
  `public/revelacao/pacote-{comum,rara,epica,lendaria}.*`; o rasgo antes dele é o `pacote.py` (quadros 1 a 84, um por faixa,
  `public/revelacao/pacote-rasgo-{A,B,C,D}.*`). A carta (verso e skin) entra por cima no app (`components/pack-stage.tsx`).
- `quadra-toro.py`: quadra de futsal molhada (tema Toró) para o fundo do quadro tático, imagem única 800x1480 (`public/mesa/temporal.webp`); as cartas entram por cima pela grade do app.
- `mesa-natal.py`: mesa tática de Natal (2026-12-01), vista de cima, imagem 800x1480: gramado verde-pinheiro, bolas de Natal nos
  galhos dos cantos de cima, presentes com laço nos cantos de baixo, neve com volume nos cantos e na borda de baixo e um cordão de
  pisca-pisca em cima e embaixo. **O pisca-pisca é feito em camadas, sem vídeo:** `pass=base` (lâmpadas quase apagadas) e
  `pass=A`, `B` e `C` (um grupo de lâmpadas aceso por vez, mesma câmera e semente; `bulbs.json` guarda onde cada lâmpada cai na tela);
  `pass=compose src=... out=public/mesa` aplica o halo e grava `natal.webp` e `natal-luzes-{a,b,c}.webp` (transparentes, só perto das
  lâmpadas do grupo, montadas para que base·(1−α) + cor·α dê o render aceso). O app anima só a opacidade das camadas. ~2,5 min por
  passe em 1200x2220 com 40 amostras (CPU, 4 núcleos); teste rápido `rx=400 ry=740 samples=12` (~7 s).
- `fusao.py`: fusão das cartas em "Sua rodada" (2026-11-11): duas plataformas sob feixes de luz, fios de energia que convergem para a
  plataforma do meio, clarão no quadro 125 e um aro de luz em volta da carta nova. Vídeo 4:5 (640x800), 5 s; as três cartas entram por cima,
  ao vivo, sobre as plataformas (`slots.json`, usado em `reveal-fusion.tsx`).

## Codificar para o iPhone
Sempre `-pix_fmt yuv420p` no mp4 **e no webm**: os quadros em PNG RGB viram VP9 "perfil 1" (4:4:4) sem isso, o Safari do iPhone
escolhe o webm, não decodifica e a tela fica preta, sem cair no mp4 (aconteceu na abertura do pacote em 2026-11-12). Confira com
`ffprobe -show_entries stream=profile,pix_fmt` (tem que dar `Profile 0` e `yuv420p`). Trocou um vídeo com o mesmo nome: suba a
versão na URL (os estáticos ficam 1 dia em cache), como o `MEDIA_VERSION` de `components/pack-stage.tsx`.

## Custos de renderização (4 núcleos, sem GPU)
Cortina 540x960: ~55 s/quadro (99 quadros). Revelação: ~45 s/quadro (90 quadros). Rodar uma de cada vez.

## Para o app
Comprimir (mp4 H.264 ou WebM), guardar uma imagem de capa, carregar só quando a tela precisar e não pôr em `/public` sem cache.

## Técnicas aproveitadas do `kevinbadi/blender-skills` (2026-11-11)

O repositório depende do Blender aberto com o addon MCP e da Meshy (paga), então não foi instalado; ficaram as técnicas:

- **Grua (low-to-high):** a câmera começa baixa, olhando de frente, e sobe até a vista final, com *ease-out* cúbico
  (`1 - (1 - t)^3`): o fim desacelera devagar e não trava (era usado no `destaques.py`, o palco dos 9 pedestais, removido em 2026-12-07: está no histórico do Git).
- **Câmera com `TRACK_TO`** num alvo (`TRACK_NEGATIVE_Z`, `UP_Y`): só a posição tem keyframes; a rotação sai do alvo.
- **Iluminação de estúdio em 4 pontos** (principal, preenchimento, contraluz e rebote).
- **Luzes de área fora do reflexo:** `visible_camera = False` e `visible_glossy = False` evitam a mancha no piso molhado.
- **HDRI/texturas da PolyHaven (CC0, grátis):** a API não abre pelo proxy da sessão na nuvem; na máquina do dono dá para baixar.

**Final sem travar:** a última pose de cada trecho tem que estar quase parada (câmera desacelerando, luzes estáveis,
faíscas encolhendo até sumir), porque o app para o vídeo no último quadro.

## Renderizar na placa de vídeo (máquina do dono)

Todo script aceita `device=gpu`: `render_device.py` liga o Cycles em OptiX (NVIDIA RTX), CUDA (NVIDIA), HIP (AMD),
oneAPI (Intel) ou Metal (Mac), nessa ordem; sem placa, avisa e segue na CPU. As texturas ficam em `texturas/`.

**No Windows (recomendado; no WSL a GPU só funciona com NVIDIA e o OptiX nem sempre):** instale o Python 3.13
(python.org) e, no PowerShell, dentro da pasta do projeto:

```powershell
py -3.13 -m venv .blender-venv
.blender-venv\Scripts\pip install bpy==5.3.0 pillow numpy
.blender-venv\Scripts\python scripts\blender\cortina.py -- device=gpu rx=720 ry=1280 samples=64 frames=1-160 out=C:\renders\cortina
```

A primeira linha impressa diz a placa usada (`GPU OPTIX NVIDIA GeForce ...`). Os quadros saem em PNG na pasta `out`;
para virar vídeo, com o ffmpeg:

```powershell
ffmpeg -framerate 30 -i C:\renders\cortina\f_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart cortina.mp4
ffmpeg -framerate 30 -i C:\renders\cortina\f_%04d.png -c:v libvpx-vp9 -pix_fmt yuv420p -b:v 0 -crf 34 cortina.webm
```

Na GPU dá para subir as amostras (`samples=64` a `128`) e a resolução (`rx=1080 ry=1920`) sem esperar horas.
`.blender-venv/` não vai para o Git.

| Script | Quadros | Saída (prefixo) |
| --- | --- | --- |
| `cortina.py` | 1-160 | `f_` |
| `spot2.py` (Melhor Jogador, final suave) | 1-150 | `s_` |
| `pacote.py` (`tier=A..D`, `mode=anim` ou `mode=still`) | 1-120 | `p_` |
| `fusao.py` (vídeo 4:5, `rx=640 ry=800`) | 1-150 (e `slots.json`, base de cada plataforma na tela) | `f_` |
| `pacote-palco.py` (`pass=base`, `luz` e `extra`, depois `pass=compose rarity=...`) | 1-100 (extra: 38-95; e `slots.json`) | `b_`, `l_`, `x_` (EXR) e `c_` (PNG) |
| `quadra-toro.py` (`flip=1` = lado do time Preto) | imagem única | `out=arquivo.png` |
| `salao-premiacao.py` (`seg=abertura`, `destaques-time`, `destaques-murcha`, `time-murcha`, `murcha-melhor`, `destaques-melhor`, `melhor-campeao`; `frames=start,arrive,end` aceita os nomes) | abertura 62-236, os outros 1-fim (e `<seg>-slots.json`) | `<seg>_` |
| `mesa-natal.py` (`pass=base`, `A`, `B`, `C`, depois `pass=compose src=... out=public/mesa`) | imagem única | `base.png`, `A.png`... e `bulbs.json` |
