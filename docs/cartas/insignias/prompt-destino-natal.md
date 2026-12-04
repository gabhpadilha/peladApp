# Prompt do Gemini: insígnia de dezembro (Destino com Natal)

Pedido do dono do app em 2026-12-04: insígnia do mês do Destino, misturada com o Natal (os prêmios de dezembro foram anunciados como de Natal). Formato de **runa de pedra** (a marca do Destino) com **um detalhe de Natal** (gorro de Papai Noel). O Gemini faz só a peça **vazia**; o Claude aplica por cima, em código, a marca do Cancha Club, o ícone do prêmio e a rodada ("R14"). Regras da fábrica: `.claude/skills/setor-cartas/fabrica-de-insignias.md`.

Gere uma imagem por cor de aro, cada uma numa conversa nova, trocando só o `[COR]`. Salve em `docs/cartas/insignias/destino-natal/pecas/` como `ouro.png`, `esmeralda.png`, `roxo.png` e `ferro.png`.

## Prompt

```
Create a single photorealistic game award badge, front view, perfectly centered, on a pure black background (#000000). Nothing else in the image.

SHAPE: a carved Norse rune stone, taller than wide (about 100 wide by 116 tall), with a slightly pointed bottom and chiseled, irregular stone edges, like an ancient runestone turned into a premium trophy badge.

MATERIAL: dark grey-green ancient stone with real texture, cracks and chips, framed by a thick polished [COR] metal rim that follows the stone's outline. Small Norse runes are carved along the rim and glow faintly emerald green (#4ee0a6). Premium 3D render look, soft studio light from above, subtle rim light, realistic reflections on the metal, high detail.

CHRISTMAS DETAIL (only one, small and elegant): a small red Santa hat with white fur trim, resting tilted on the top-left corner of the rune stone, as if someone hung it there. A little fresh snow on the top edge of the stone. No other Christmas elements.

LEAVE THESE THREE AREAS COMPLETELY EMPTY AND PLAIN (we add the content later in software):
1. TOP: a small flat round seal in the metal, at the top center, under the hat but not covered by it. EMPTY, no symbol.
2. CENTER: a large smooth recessed circular medallion in dark polished stone, taking about 45% of the badge width. EMPTY: no icon, no rune, no letter, no number, no drawing.
3. BOTTOM: a small flat horizontal metal plate near the bottom point. EMPTY: no text, no number.

Do NOT write any text, letters, numbers or logos anywhere. No background scene, no floor, no shadow on the ground, no glow spreading far outside the badge, no watermark. Square image, 1024 x 1024, the badge filling about 80% of the height.
```

## Troque `[COR]` por

| Arquivo | `[COR]` | Prêmios |
|---|---|---|
| `ouro.png` | `warm polished gold` | Melhor Jogador, Campeão do Mês |
| `esmeralda.png` | `emerald green (#4ee0a6) tinted metal` | Gol da Rodada, Goleador, Atacante, Criativo, Defensor, Goleiro |
| `roxo.png` | `deep amethyst purple metal` | Time do Mês |
| `ferro.png` | `dark gunmetal grey, slightly rusty` | Bola Murcha |

## Se vier errado, responda na mesma conversa

- **Veio com símbolo, runa ou texto no centro ou na placa:** `Remove everything inside the central medallion, the top seal and the bottom plate. Keep the three areas completely plain and empty.`
- **O gorro cobre o centro ou o selo do topo:** `Make the Santa hat smaller and move it to the top-left corner only, not covering the top seal or the center.`
- **Fundo com cenário ou não preto:** `Put the badge on a pure black background with nothing else.`
- **Parece desenho, não foto:** `Make it photorealistic, like a 3D render of real carved stone and polished metal.`
- **Formato redondo ou de escudo comum:** `The shape must be a carved Norse rune stone, taller than wide, with chiseled irregular edges.`

## Depois

Mande as 4 imagens: o Claude recorta o fundo, encaixa na caixa 100 × 116, aplica a marca, o ícone e a rodada, e monta a prévia na carta, no arco.
