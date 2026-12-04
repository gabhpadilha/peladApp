# Prompts do Gemini: insígnias do Destino (rascunho para janeiro)

Projeto: `docs/superpowers/specs/2026-12-04-insignias-design.md`. O dono do app quer as insígnias "mais premium, mais fotorrealistas, conforme o evento" (2026-12-04). O esboço em código serviu só para validar o lugar e o tamanho.

**Como montamos:** o Gemini faz só a **moldura do escudo**, com o miolo liso e vazio. O ícone do prêmio e o número da rodada ("R14", "DEZ") entram por cima, em código, para cada insígnia sair nítida e com o número certo. Uma moldura por cor de prêmio:

| Cor | Prêmios |
|---|---|
| Ouro | Melhor Jogador, Campeão do Mês |
| Esmeralda | Gol da Rodada, Goleador da Rodada, Melhor Atacante, Mais Criativo, Melhor Defensor, Melhor Goleiro |
| Roxo | Time do Mês |
| Ferro escuro | Bola Murcha |

Peça cada uma numa conversa nova, com o mesmo texto, trocando só a linha da cor. Salve as peças em `docs/cartas/insignias/pecas/` com o nome da cor (`ouro.png`, `esmeralda.png`…).

## Prompt (em inglês: o Gemini segue melhor)

```
Photorealistic game badge, front view, centered, on a pure black background (#000000), nothing else in the image.

Shape: a small heraldic shield (taller than wide, pointed bottom, slightly flared top corners), like a premium trophy emblem from a sports collectible game.

Material and style: forged dark iron with hammered texture and worn edges, a thick polished [COLOR] metal rim around the whole shield, three small Norse-style runes engraved on the top rim glowing faint emerald green, tiny emerald gem set at the top center. Subtle rim light, soft studio lighting from above, realistic reflections, high detail, 3D render look.

Center: a smooth, EMPTY recessed medallion area in dark iron, flat and plain, with NO icon, NO text, NO numbers and NO symbols inside (we add them later).

Bottom: a small plain empty plate under the medallion for a short label, with NO text.

No background scene, no glow spilling far outside the shield, no shadows on the ground, no text anywhere, no watermark. Square image, 1024 x 1024, the shield filling about 80% of the height.
```

Troque `[COLOR]` por:

- **Ouro:** `warm gold`
- **Esmeralda:** `emerald green (#4ee0a6)`
- **Roxo:** `deep amethyst purple`
- **Ferro escuro:** `gunmetal grey, slightly rusty`

## Se vier errado

- Veio com ícone ou texto no meio: responda "remove everything inside the central medallion and the bottom plate, keep them plain and empty".
- Fundo não preto ou com cenário: "put it on a pure black background, nothing else".
- Muito "desenho": "make it photorealistic, like a 3D render of real forged metal".
