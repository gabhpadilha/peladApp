# Prompt do Gemini: halo e flutuantes do Destino com Natal (dezembro)

Pedido do dono do app em 2026-12-05: as insígnias de dezembro (a runa com gorro) ficaram sem elementos e parecem menos premium que as de Halloween e do Toró. **A runa continua a mesma** (peças, medidas e layout aprovados não mudam); o Gemini faz só uma folha nova com o **anel que gira atrás** e as **peças que flutuam em volta**, no estilo da peça aprovada. Regras gerais: `.claude/skills/setor-cartas/fabrica-de-insignias.md`.

| Folha | Anexe a peça aprovada | O que vem | Salve como |
|---|---|---|---|
| 1 | `pecas/ouro.jpg` | anel + 4 flutuantes, acentos de ouro | `ouro-camadas.png` |
| 2 | (editar a folha 1) | o mesmo, acentos de esmeralda | `esmeralda-camadas.png` |
| 3 | `pecas/roxo.jpg` | só o anel, em roxo | `roxo-camadas.png` |
| 4 | `pecas/campeao.jpg` | só o anel, em obsidiana e ouro | `campeao-camadas.png` |

A Bola Murcha (`ferro`) fica sem elementos, como nas outras coleções. Salve em `docs/cartas/insignias/destino-natal/pecas/`. Não precisa de máscara: a runa não muda.

## 1. Ouro (conversa nova, com `ouro.jpg` anexada)

```
The attached image is an approved award badge: a carved Norse rune stone with a gold rim, glowing emerald runes and a small Santa hat with snow. Do NOT redraw the badge.

Create a NEW photorealistic game asset sheet in the exact same style, materials and lighting as the attached badge, on a pure black background (#000000), landscape 16:9. Only these pieces, well spaced apart, nothing touching:

PIECE A (left, large, centered): a thin flat circular ring seen from the front, empty in the middle, made of small carved runestone fragments and a thin band of warm polished gold, with Norse runes along it glowing faintly emerald green (#4ee0a6), a little fresh snow resting on top of some fragments and a few tiny snowflakes caught in it. It will spin slowly behind the badge, so it must be a clean even circle, the same thickness all around.

PIECE B (right, in a row with space between each): four small floating elements: one small carved rune stone chip with a glowing emerald rune, one real snowflake, one small sprig of pine with a red berry, one tiny chunk of gold with snow on it.

Do NOT include the badge itself. No text, letters, numbers or logos. No scene, no floor, no shadows on the ground, no glow spreading outside the pieces, no watermark.
```

## 2. Esmeralda (editar a folha 1 aprovada)

```
Edit this exact image. Keep everything the same: the ring shape, size and position, the four floating pieces, the camera angle and the pure black background.
Change only the gold: make the band of the ring and the tiny metal chunk a deep polished emerald green metal instead of gold. Keep it photorealistic. No text, letters, numbers or logos.
```

## 3. Roxo, Time do Mês (conversa nova, com `roxo.jpg` anexada)

```
The attached image is an approved award badge: a carved Norse rune stone with a purple metal rim and a small Santa hat with snow. Do NOT redraw the badge.

Create a NEW photorealistic image in the exact same style, materials and lighting, on a pure black background (#000000), square. Only one piece, centered: a thin flat circular ring seen from the front, empty in the middle, made of small carved runestone fragments and a thin band of polished deep amethyst purple metal, with Norse runes along it glowing faintly violet, a little fresh snow on some fragments. A clean even circle, the same thickness all around, it will spin slowly behind the badge.

Do NOT include the badge itself. No text, letters, numbers or logos. No scene, no floor, no glow spreading outside the ring, no watermark.
```

## 4. Campeão do Mês (conversa nova, com `campeao.jpg` anexada)

```
The attached image is an approved award badge: a rune stone of polished black obsidian with veins of real gold and a gold rim. Do NOT redraw the badge.

Create a NEW photorealistic image in the exact same style, materials and lighting, on a pure black background (#000000), square. Only one piece, centered: a thin flat circular ring seen from the front, empty in the middle, made of small polished black obsidian fragments joined by thin veins of real gold, with a second very thin inner gold line, a little fresh snow on some fragments. A clean even circle, the same thickness all around, it will spin slowly behind the badge. Photographed like luxury jewelry, no glow.

Do NOT include the badge itself. No text, letters, numbers or logos. No scene, no floor, no watermark.
```

## Depois (Claude)

`python3 scripts/cartas/recortar-insignia-camadas.py destino-natal <peça> --so-camadas` gera `public/insignias/destino-natal/<peça>-halo.webp` e `<peça>-flutuante-N.webp` sem mexer na runa. Depois, `halo` e `floaters` entram nas linhas de `DESTINO_NATAL` em `lib/badge-themes.ts`, e o centro e o tamanho do halo são conferidos na prévia (a runa é alta: talvez `haloSize` maior, como na gota).

## Se vier errado, responda na mesma conversa

- **Desenhou a runa junto:** `Remove the badge. I only want the ring and the floating pieces on black.`
- **Anel torto ou oval:** `Make the ring a perfect even circle seen straight from the front, same thickness all around.`
- **Peças encostando:** `Separate the pieces with more black space between them, nothing touching.`
- **Cara de IA:** `Make it look like a real photographed object: less shine, more wear and natural imperfections, no glow.`
