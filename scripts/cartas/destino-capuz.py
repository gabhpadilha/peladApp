"""Troca o capuz pintado da Destino pelo capuz 3D do dono (2026-12-01).

O capuz que vinha na moldura do Gemini tinha o miolo transparente (a carta aparecia através
dele, "a toca vazada"). O dono aprovou em 2026-11-11 o capuz 3D, peça própria renderizada
sobre preto e recortada por inundação a partir da borda (o miolo escuro continua opaco):
`prototipos/destino-capuz-3d-recorte.png` (original em `destino-capuz-3d-dono.jpg`).

Este script apaga o capuz pintado da camada que vaza da carta, refaz o trecho do trilho de aço
que ficava atrás dele (copiando o trilho vizinho, que é igual em toda a largura) e põe o capuz 3D
por cima, assentado na moldura como no teste 3D aprovado, com uma sombra suave embaixo.
Tamanho: o capuz tem de terminar antes da linha do nome do jogador (y ~206 nesta camada);
maior que isso ele cobre o apelido (testado em 2026-12-01 com 262 px de largura).

Uso: python3 scripts/cartas/destino-capuz.py
Entrada: public/cartas/fundos/premium-destino-vaza.webp (a camada antiga, 1000 x 1400)
Saída:   public/cartas/fundos/premium-destino-vaza-v2.webp (nome novo: o cache dos estáticos é de 1 dia)
"""
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / "docs/superpowers/specs/2026-10-28-cartas-assets/prototipos"
FUNDOS = ROOT / "public/cartas/fundos"

# Capuz pintado na camada antiga: x 381-617, y 20-240 (medido pelo alfa e sobre fundo magenta).
PAINTED = (370, 0, 630, 250)
# Trilho de aço do topo da moldura: y 110-186 (alfa cheio de 120 a 176).
RAIL_TOP, RAIL_BOTTOM = 108, 188
# Distância do trecho de trilho copiado (à esquerda ou à direita do capuz).
RAIL_SHIFT = 180
HOOD_WIDTH = 180  # termina em y ~207, antes da linha do nome
HOOD_TOP = 2
CENTER_X = 500
SHADOW_OPACITY = 0.55


def main() -> None:
    layer = Image.open(FUNDOS / "premium-destino-vaza.webp").convert("RGBA")
    pixels = layer.load()
    x0, y0, x1, y1 = PAINTED
    for x in range(x0, x1):
        source_x = x - RAIL_SHIFT if x < CENTER_X else x + RAIL_SHIFT
        for y in range(y0, y1):
            pixels[x, y] = pixels[source_x, y] if RAIL_TOP <= y < RAIL_BOTTOM else (0, 0, 0, 0)
    hood = Image.open(PROTO / "destino-capuz-3d-recorte.png").convert("RGBA")
    hood = hood.resize((HOOD_WIDTH, round(hood.height * HOOD_WIDTH / hood.width)), Image.LANCZOS)
    left = CENTER_X - hood.width // 2

    # Sombra: a silhueta do capuz, escura, desfocada e um pouco abaixo.
    alpha = hood.getchannel("A").point(lambda value: round(value * SHADOW_OPACITY))
    shadow = Image.new("RGBA", hood.size, (0, 0, 0, 0))
    shadow.putalpha(alpha)
    pad = 24
    shadow_canvas = Image.new("RGBA", (hood.width + pad * 2, hood.height + pad * 2), (0, 0, 0, 0))
    shadow_canvas.alpha_composite(shadow, (pad, pad))
    shadow_canvas = shadow_canvas.filter(ImageFilter.GaussianBlur(10))
    layer.alpha_composite(shadow_canvas, (left - pad, HOOD_TOP - pad + 10))

    layer.alpha_composite(hood, (left, HOOD_TOP))
    out = FUNDOS / "premium-destino-vaza-v2.webp"
    layer.save(out, "WEBP", quality=88, method=6)
    print(out, f"capuz {hood.width}x{hood.height} em x={left}, y={HOOD_TOP}")


if __name__ == "__main__":
    main()
