# Prompt do Gemini: insígnias de outubro (Halloween), versão 2

Pedido do dono do app em 2026-12-05: formato próprio de cada campanha (no Halloween, abóbora e caveira; nada de runa do Destino) e a insígnia montada em **camadas, como as skins**: o corpo da insígnia, um **halo que gira atrás** e **peças que flutuam em volta**. Tudo numa imagem só (uma "folha de peças"), que o Claude separa depois. Regras que não mudam (selo, medalhão e placa vazios; cor pelo peso do prêmio; layout travado por dentro): `.claude/skills/setor-cartas/fabrica-de-insignias.md`.

| Peça | Formato | Prêmios | Arquivo |
|---|---|---|---|
| 1 | Abóbora com aro de ouro (folha completa: corpo + halo + flutuantes) | Melhor Jogador | `abobora-ouro.png` |
| 2 | A mesma abóbora em laranja-abóbora | Destaques (Atacante, Criativo, Defensor, Goleiro, Gol, Goleador) | `abobora-laranja.png` |
| 3 | Abóbora podre (feia de propósito) | Bola Murcha | `abobora-podre.png` |
| 4 | Caveira com aro roxo | Time do Mês | `caveira-roxa.png` |
| 5 | A mesma caveira em obsidiana com veios de ouro | Campeão do Mês | `caveira-campeao.png` |

Salve em `docs/cartas/insignias/halloween/pecas/`. Faça a 1 primeiro, numa conversa nova; a 2 e a 3 editando a 1 aprovada; a 4 numa conversa nova; a 5 editando a 4.

## 1. Abóbora de ouro (folha completa)

```
Create a photorealistic game asset sheet on a pure black background (#000000), landscape 16:9. Three separate pieces, well spaced apart, nothing touching.

PIECE A (left half, large, centered vertically): a premium award badge shaped like a carved Halloween pumpkin, front view, about as tall as it is wide, with a short curled stem on top. The pumpkin is dark burnt-orange with real texture and deep ribs, framed by a thick polished warm gold rim that follows its outline. Photographed like a luxury collectible: soft studio light from above, real reflections on the gold, deep shadows in the ribs, small natural imperfections. Inside the pumpkin, a warm candle glow leaks only through thin carved cracks along the edges.
LEAVE THESE THREE AREAS COMPLETELY EMPTY AND PLAIN (content is added later in software):
1. TOP: a small flat round gold seal at the base of the stem. EMPTY, no symbol.
2. CENTER: a large smooth recessed circular medallion of dark polished stone in the middle of the pumpkin, about 45% of the badge width. EMPTY: no face, no icon, no letter, no number.
3. BOTTOM: a small flat horizontal gold plate near the bottom edge. EMPTY: no text.

PIECE B (top right): a thin flat circular ring, seen from the front, made of twisted dark pumpkin vines with small curled tendrils and a few tiny leaves, faintly lit by orange light. It will spin slowly behind the badge. Empty in the middle.

PIECE C (bottom right, in a row with space between each): four small floating elements: two tiny bats in different poses, one small glowing ember, one small curled dry leaf.

No text, letters, numbers or logos anywhere. No scene, no floor, no shadows on the ground, no glow spreading outside the pieces, no watermark.
```

## 2. Abóbora laranja (editar a 1 aprovada)

```
Edit this exact image. Keep everything the same: the pumpkin shape, size and stem, the empty seal, the empty central medallion, the empty bottom plate, the ring and the floating pieces, the camera angle and the pure black background.

Change only the rim of the badge: make it a deep burnt-orange copper metal instead of gold, with a slightly stronger pumpkin-orange glow in the carved cracks. Keep it photorealistic. No text, letters, numbers or logos.
```

## 3. Abóbora podre, Bola Murcha (editar a 1 aprovada)

```
Edit this exact image. Keep the same pumpkin shape, size and position, the empty seal, the empty central medallion and the empty bottom plate, and the pure black background. Remove the ring and the floating pieces.

Make the badge ugly on purpose, a rotten forgotten pumpkin: the pumpkin turns pale and greyish with soft rotten spots, mold and a sagging side, the stem is broken, the gold rim becomes dull rusty iron with flaking paint, no candle glow. Second-hand, cheap, no shine. Keep it photorealistic. No text, letters, numbers or logos.
```

## 4. Caveira roxa, Time do Mês (conversa nova)

```
Create a photorealistic game asset sheet on a pure black background (#000000), landscape 16:9. Two separate pieces, well spaced apart.

PIECE A (left half, large): a premium award badge shaped like an ornate carved skull, front view, slightly taller than wide, made of aged ivory bone with real texture and fine cracks, framed by a thick polished deep amethyst purple metal rim that follows its outline. Elegant, not scary: like a jewelled Day of the Dead skull made by a master craftsman. Soft studio light, real reflections, natural imperfections.
LEAVE THESE THREE AREAS COMPLETELY EMPTY AND PLAIN:
1. TOP: a small flat round purple metal seal on the top of the skull. EMPTY, no symbol.
2. CENTER: a large smooth recessed circular medallion of dark polished stone on the forehead and between the eyes, about 45% of the badge width. EMPTY: no icon, no letter, no number.
3. BOTTOM: a small flat horizontal purple metal plate on the jaw. EMPTY: no text.

PIECE B (right half): a thin flat circular ring seen from the front, made of small carved bones and tiny purple gems in a chain. It will spin slowly behind the badge. Empty in the middle.

No text, letters, numbers or logos anywhere. No scene, no floor, no watermark.
```

## 5. Caveira do Campeão do Mês (editar a 4 aprovada)

```
Edit this exact image. Keep the same skull shape, size and position, the empty seal, the empty central medallion, the empty bottom plate, the ring and the pure black background.

Change only the materials: the bone becomes polished black obsidian with thin natural veins of real gold running through it, like a precious stone repaired with gold, and the purple rim becomes rich deep polished gold with a second very thin inner gold line. The ring becomes gold bones. No crown, no wings, no added ornaments. Photographed like luxury jewelry, no glow. No text, letters, numbers or logos.
```

## Se vier errado, responda na mesma conversa

- **Rosto da abóbora ou desenho no medalhão:** `Remove everything inside the central medallion, the top seal and the bottom plate. Keep the three areas completely plain and empty.`
- **Peças encostando:** `Separate the pieces with more black space between them, nothing touching.`
- **Mudou o formato ao editar:** `Keep the exact original badge shape, I only want the materials changed.`
- **Cara de IA:** `Make it look like a real photographed object: less shine, less symmetry, more wear and natural imperfections, no glow.`
