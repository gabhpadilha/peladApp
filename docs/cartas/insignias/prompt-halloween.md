# Prompt do Gemini: insígnias de outubro (Halloween)

Pedido do dono do app em 2026-12-05: as insígnias dos prêmios de outubro ganham a coleção do Halloween, para os meses passados não ficarem com o desenho do Destino. Regras da fábrica (layout travado, cores do aro, caixa 100 × 116): `.claude/skills/setor-cartas/fabrica-de-insignias.md`.

**Formato do mês:** uma **lápide gótica** de pedra escura, com o topo em arco pontudo de catedral, aro de **ferro forjado** e um detalhe só de Halloween: **uma teia de aranha pequena no canto de cima**. Cor do evento (aro dos destaques): **laranja-abóbora**, com entalhes que brilham por dentro como lanterna de abóbora.

## Como fazer (o que funcionou em dezembro)

1. **Primeiro só a de ouro, do zero** (prompt 1). Se não gostar, peça ajustes na mesma conversa até aprovar.
2. **As outras 4 saem editando a de ouro aprovada** (prompt 2): anexe a imagem de ouro e cole o prompt trocando o `[MATERIAL]`. Gerar cada uma do zero fazia o Gemini mudar o formato.
3. Salve em `docs/cartas/insignias/halloween/pecas/` como `ouro.png`, `abobora.png`, `roxo.png`, `campeao.png` e `ferro.png`.

## Prompt 1: a de ouro, do zero

```
Create a single photorealistic game award badge, front view, perfectly centered, on a pure black background (#000000). Nothing else in the image.

SHAPE: a gothic tombstone plaque, taller than wide (about 100 wide by 116 tall), with a pointed cathedral arch on top, straight sides and a flat bottom with two small carved steps, like an old cemetery headstone turned into a premium trophy badge.

MATERIAL: dark charcoal-black weathered stone with real texture, moss in the cracks and small chips, framed by a thick polished warm gold rim that follows the outline. Small gothic carvings along the rim glow faintly from inside with a warm pumpkin-orange light (#ff8a2a), like a carved jack-o'-lantern. Photographed like a luxury product: soft studio light from above, realistic reflections on the metal, deep shadows in the carvings, real wear marks. No magic glow, no sparkles, no lens flare.

HALLOWEEN DETAIL (only one, small and elegant): a small delicate spider web in the top-left corner of the stone, with a few dew drops. No pumpkins, no bats, no skulls, no ghosts.

LEAVE THESE THREE AREAS COMPLETELY EMPTY AND PLAIN (we add the content later in software):
1. TOP: a small flat round seal in the metal, at the top center, under the arch tip, not covered by the web. EMPTY, no symbol.
2. CENTER: a large smooth recessed circular medallion in dark polished stone, taking about 45% of the badge width. EMPTY: no icon, no letter, no number, no drawing.
3. BOTTOM: a small flat horizontal metal plate near the bottom. EMPTY: no text, no number.

Do NOT write any text, letters, numbers or logos anywhere. No background scene, no floor, no shadow on the ground, no glow spreading far outside the badge, no watermark. Square image, 1024 x 1024, the badge filling about 80% of the height.
```

## Prompt 2: as outras, editando a de ouro aprovada

Anexe a de ouro aprovada e cole, trocando `[MATERIAL]`:

```
Edit this exact badge. Keep EVERYTHING the same: the same tombstone shape and size, the same carvings, the same spider web, the same empty top seal, the same empty central medallion, the same empty bottom plate, the same camera angle and the same pure black background.

Change only the materials: [MATERIAL]

Keep it photorealistic, like a real photographed object, with the same soft studio light. Do not add text, letters, numbers or logos. Do not change the shape.
```

| Arquivo | `[MATERIAL]` | Prêmios |
|---|---|---|
| `abobora.png` | `make the rim a deep burnt-orange metal, like copper heated by fire, and make the carvings glow a little stronger in pumpkin orange.` | Gol da Rodada, Goleador, Atacante, Criativo, Defensor, Goleiro |
| `roxo.png` | `make the rim a deep amethyst purple metal and make the carvings glow a soft violet.` | Time do Mês |
| `campeao.png` | `replace the black stone with polished black obsidian with thin natural veins of real gold, like a precious stone repaired with gold, and make the gold rim richer with a second very thin inner gold line. No crown, no wings, no added ornaments.` | Campeão do Mês |
| `ferro.png` | `make it look cheap and worn out: the rim becomes dull rusty iron with flaking paint, the stone gets dirty and cracked, the carvings stop glowing and look faded, the web becomes torn and dusty. Ugly on purpose, second-hand, no shine.` | Bola Murcha |

## Se vier errado, responda na mesma conversa

- **Símbolo, letra ou número no centro, no selo ou na placa:** `Remove everything inside the central medallion, the top seal and the bottom plate. Keep the three areas completely plain and empty.`
- **Mudou o formato:** `Keep the exact original badge shape, I only want the materials changed.`
- **Cara de IA (brilho demais, simétrico demais):** `Make it look like a real photographed object: less shine, less symmetry, more wear and natural imperfections, no glow.`
- **Teia grande ou cobrindo o selo:** `Make the spider web smaller and keep it in the top-left corner only, not covering the top seal.`

## Depois

Mande as 5 imagens: o Claude mede o selo, o medalhão e a placa (`scripts/cartas/medir-insignia.py`), recorta todas na mesma caixa centrada no medalhão, aplica a marca, o ícone e a rodada (layout travado) e monta a prévia na Coleção e na premiação.
