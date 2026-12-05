# Prompt do Gemini: insígnias de novembro (Toró)

Pedido do dono do app em 2026-12-05: as insígnias dos prêmios de novembro ganham a coleção do Toró, para os meses passados não ficarem com o desenho do Destino. Regras da fábrica (layout travado, cores do aro, caixa 100 × 116): `.claude/skills/setor-cartas/fabrica-de-insignias.md`.

**Formato do mês:** um **escudo de ardósia molhada**, de pedra escura e lisa, com o aro em **metal escovado** e um detalhe só de Toró: **gotas de chuva escorrendo pela pedra e uma rachadura fina com um fio de raio azul**. Cor do evento (aro dos destaques): **azul-elétrico**, a cor das skins do Toró.

## Como fazer (o que funcionou em dezembro)

1. **Primeiro só a de ouro, do zero** (prompt 1). Se não gostar, peça ajustes na mesma conversa até aprovar.
2. **As outras 4 saem editando a de ouro aprovada** (prompt 2): anexe a imagem de ouro e cole o prompt trocando o `[MATERIAL]`. Gerar cada uma do zero fazia o Gemini mudar o formato.
3. Salve em `docs/cartas/insignias/toro/pecas/` como `ouro.png`, `azul.png`, `roxo.png`, `campeao.png` e `ferro.png`.

## Prompt 1: a de ouro, do zero

```
Create a single photorealistic game award badge, front view, perfectly centered, on a pure black background (#000000). Nothing else in the image.

SHAPE: a heraldic shield, taller than wide (about 100 wide by 116 tall), with a slightly curved top edge, straight sides and a pointed bottom, like a classic football club crest turned into a premium trophy badge.

MATERIAL: dark wet slate stone, smooth and almost black, framed by a thick polished warm gold rim that follows the outline. The surface is wet after a storm: real rain drops beading and running down the stone and the metal. Photographed like a luxury product: soft studio light from above, realistic reflections on the wet metal, real wear marks. No magic glow, no sparkles, no lens flare.

STORM DETAIL (only one, small and elegant): a thin natural crack in the stone near the top-right corner with a faint electric-blue (#4aa8ff) lightning glow inside it. No clouds, no umbrella, no big lightning bolt.

LEAVE THESE THREE AREAS COMPLETELY EMPTY AND PLAIN (we add the content later in software):
1. TOP: a small flat round seal in the metal, at the top center. EMPTY, no symbol.
2. CENTER: a large smooth recessed circular medallion in dark polished stone, taking about 45% of the badge width. EMPTY: no icon, no letter, no number, no drawing.
3. BOTTOM: a small flat horizontal metal plate near the bottom point. EMPTY: no text, no number.

Do NOT write any text, letters, numbers or logos anywhere. No background scene, no floor, no shadow on the ground, no glow spreading far outside the badge, no watermark. Square image, 1024 x 1024, the badge filling about 80% of the height.
```

## Prompt 2: as outras, editando a de ouro aprovada

Anexe a de ouro aprovada e cole, trocando `[MATERIAL]`:

```
Edit this exact badge. Keep EVERYTHING the same: the same shield shape and size, the same rain drops, the same crack, the same empty top seal, the same empty central medallion, the same empty bottom plate, the same camera angle and the same pure black background.

Change only the materials: [MATERIAL]

Keep it photorealistic, like a real photographed object, with the same soft studio light. Do not add text, letters, numbers or logos. Do not change the shape.
```

| Arquivo | `[MATERIAL]` | Prêmios |
|---|---|---|
| `azul.png` | `make the rim a deep electric-blue anodized metal (#4aa8ff), still wet, and make the lightning in the crack a little brighter.` | Gol da Rodada, Goleador, Atacante, Criativo, Defensor, Goleiro |
| `roxo.png` | `make the rim a deep amethyst purple metal, still wet, and make the lightning in the crack violet.` | Time do Mês |
| `campeao.png` | `replace the slate with polished black obsidian with thin natural veins of real gold, like a precious stone repaired with gold, and make the gold rim richer with a second very thin inner gold line. Keep the rain drops. No crown, no wings, no added ornaments.` | Campeão do Mês |
| `ferro.png` | `make it look cheap and worn out: the rim becomes dull rusty iron with flaking paint, the stone gets dirty and chipped, the rain becomes muddy streaks, the lightning in the crack is gone. Ugly on purpose, second-hand, no shine.` | Bola Murcha |

## Se vier errado, responda na mesma conversa

- **Símbolo, letra ou número no centro, no selo ou na placa:** `Remove everything inside the central medallion, the top seal and the bottom plate. Keep the three areas completely plain and empty.`
- **Mudou o formato:** `Keep the exact original badge shape, I only want the materials changed.`
- **Cara de IA (brilho demais, simétrico demais):** `Make it look like a real photographed object: less shine, less symmetry, more wear and natural imperfections, no glow.`
- **Raio grande demais:** `Make the lightning a very thin faint line inside the crack only.`

## Depois

Mande as 5 imagens: o Claude mede o selo, o medalhão e a placa (`scripts/cartas/medir-insignia.py`), recorta todas na mesma caixa centrada no medalhão, aplica a marca, o ícone e a rodada (layout travado) e monta a prévia na Coleção e na premiação.
