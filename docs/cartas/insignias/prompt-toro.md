# Prompt do Gemini: insígnias de novembro (Toró), versão 2

Pedido do dono do app em 2026-12-05: formato próprio de cada campanha (no Toró, chuva e tempestade; nada de runa do Destino) e a insígnia montada em **camadas, como as skins**: o corpo da insígnia, um **halo que gira atrás** e **peças que flutuam em volta**. Tudo numa imagem só (uma "folha de peças"), que o Claude separa depois. Regras que não mudam (selo, medalhão e placa vazios; cor pelo peso do prêmio; layout travado por dentro): `.claude/skills/setor-cartas/fabrica-de-insignias.md`.

| Peça | Formato | Prêmios | Arquivo |
|---|---|---|---|
| 1 | Gota de chuva com aro de ouro (folha completa: corpo + halo + flutuantes) | Melhor Jogador | `gota-ouro.png` |
| 2 | A mesma gota em azul-elétrico | Destaques (Atacante, Criativo, Defensor, Goleiro, Gol, Goleador) | `gota-azul.png` |
| 3 | Gota de lama (feia de propósito) | Bola Murcha | `gota-lama.png` |
| 4 | Nuvem de tempestade com aro roxo | Time do Mês | `nuvem-roxa.png` |
| 5 | A mesma nuvem em obsidiana com raios de ouro | Campeão do Mês | `nuvem-campeao.png` |

Salve em `docs/cartas/insignias/toro/pecas/`. Faça a 1 primeiro, numa conversa nova; a 2 e a 3 editando a 1 aprovada; a 4 numa conversa nova; a 5 editando a 4.

## 1. Gota de ouro (folha completa)

```
Create a photorealistic game asset sheet on a pure black background (#000000), landscape 16:9. Three separate pieces, well spaced apart, nothing touching.

PIECE A (left half, large, centered vertically): a premium award badge shaped like a single raindrop, front view, pointed at the top and round at the bottom, slightly taller than wide. The body is dark storm-blue glass, deep and translucent, with real tiny water beads on the surface, framed by a thick polished warm gold rim that follows its outline. A very thin crack of electric-blue (#4aa8ff) lightning runs inside the glass near one edge. Photographed like a luxury collectible: soft studio light from above, real reflections on the wet gold, natural imperfections.
LEAVE THESE THREE AREAS COMPLETELY EMPTY AND PLAIN (content is added later in software):
1. TOP: a small flat round gold seal just below the pointed tip. EMPTY, no symbol.
2. CENTER: a large smooth recessed circular medallion of dark polished stone in the round belly of the drop, about 45% of the badge width. EMPTY: no icon, no letter, no number.
3. BOTTOM: a small flat horizontal gold plate near the bottom edge. EMPTY: no text.

PIECE B (top right): a thin flat circular ring seen from the front, made of swirling dark storm clouds with a few thin lines of rain, lit faintly from inside by blue lightning. It will spin slowly behind the badge. Empty in the middle.

PIECE C (bottom right, in a row with space between each): four small floating elements: two small clear raindrops, one tiny jagged lightning bolt in electric blue, one small splash of water.

No text, letters, numbers or logos anywhere. No scene, no floor, no shadows on the ground, no glow spreading outside the pieces, no watermark.
```

## 2. Gota azul (editar a 1 aprovada)

```
Edit this exact image. Keep everything the same: the raindrop shape and size, the empty seal, the empty central medallion, the empty bottom plate, the ring and the floating pieces, the camera angle and the pure black background.

Change only the rim of the badge: make it a deep electric-blue anodized metal (#4aa8ff) instead of gold, still wet, with the lightning inside a little brighter. Keep it photorealistic. No text, letters, numbers or logos.
```

## 3. Gota de lama, Bola Murcha (editar a 1 aprovada)

```
Edit this exact image. Keep the same raindrop shape, size and position, the empty seal, the empty central medallion and the empty bottom plate, and the pure black background. Remove the ring and the floating pieces.

Make the badge ugly on purpose, a dirty puddle drop: the glass turns into murky brown muddy water with bits of dirt, the lightning is gone, the gold rim becomes dull rusty iron with flaking paint and mud stains. Second-hand, cheap, no shine. Keep it photorealistic. No text, letters, numbers or logos.
```

## 4. Nuvem roxa, Time do Mês (conversa nova)

```
Create a photorealistic game asset sheet on a pure black background (#000000), landscape 16:9. Two separate pieces, well spaced apart.

PIECE A (left half, large): a premium award badge shaped like a puffy storm cloud, front view, slightly wider at the top and with a flat bottom, made of dark carved stone that looks like a frozen thunder cloud, framed by a thick polished deep amethyst purple metal rim that follows its outline. A few thin violet lightning cracks run inside the stone near the edges. Soft studio light, real reflections, natural imperfections.
LEAVE THESE THREE AREAS COMPLETELY EMPTY AND PLAIN:
1. TOP: a small flat round purple metal seal on the top of the cloud. EMPTY, no symbol.
2. CENTER: a large smooth recessed circular medallion of dark polished stone in the middle of the cloud, about 45% of the badge width. EMPTY: no icon, no letter, no number.
3. BOTTOM: a small flat horizontal purple metal plate at the bottom edge. EMPTY: no text.

PIECE B (right half): a thin flat circular ring seen from the front, made of falling rain lines and small violet lightning sparks in a circle. It will spin slowly behind the badge. Empty in the middle.

No text, letters, numbers or logos anywhere. No scene, no floor, no watermark.
```

## 5. Nuvem do Campeão do Mês (editar a 4 aprovada)

```
Edit this exact image. Keep the same cloud shape, size and position, the empty seal, the empty central medallion, the empty bottom plate, the ring and the pure black background.

Change only the materials: the stone becomes polished black obsidian, the violet lightning cracks become thin veins of real gold, like a precious stone repaired with gold, and the purple rim becomes rich deep polished gold with a second very thin inner gold line. The ring becomes gold rain lines. No crown, no wings, no added ornaments. Photographed like luxury jewelry, no glow. No text, letters, numbers or logos.
```

## Máscara das áreas de informação (uma por peça, editando a peça aprovada)

Pedido do dono do app em 2026-12-05, para o centro do logo, do ícone e da rodada sair exato na primeira vez, sem medir a olho. Depois de aprovar cada peça, na **mesma conversa**, mande:

```
Edit this exact image. Change nothing else at all: same pieces, same positions, same size, same angle, same lighting, same background.
Only fill these three empty areas of the badge with a flat solid color, edge to edge, with hard clean edges, no shading, no texture, no gradient, no reflections:
1. the face of the small round seal at the top: pure green #00FF00
2. the face of the large round medallion in the center: pure magenta #FF00FF
3. the face of the small plate at the bottom: pure cyan #00FFFF
```

Salve como `<peça>-mascara.png` ao lado da peça (ex.: `gota-ouro-mascara.png`). O script `scripts/cartas/recortar-insignia-camadas.py` lê a máscara, alinha com a arte e mede as três áreas sozinho. Se o Gemini pintar fora da área ou mudar o desenho, responda: `Only the three flat color areas may change. Keep everything else exactly as in the previous image.`

## Se vier errado, responda na mesma conversa

- **Desenho no medalhão, no selo ou na placa:** `Remove everything inside the central medallion, the top seal and the bottom plate. Keep the three areas completely plain and empty.`
- **Peças encostando:** `Separate the pieces with more black space between them, nothing touching.`
- **Mudou o formato ao editar:** `Keep the exact original badge shape, I only want the materials changed.`
- **Cara de IA:** `Make it look like a real photographed object: less shine, less symmetry, more wear and natural imperfections, no glow.`
