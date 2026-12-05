# Separa uma "folha de peças" do Gemini (insígnia em camadas, 2026-12-05) em corpo, halo e flutuantes, tira o fundo preto
# e mede o selo, o medalhão e a placa do corpo.
#   corpo: a maior peça da metade esquerda, encaixada numa caixa 480x570 (proporção 0,8417, a mesma do Badge), centrada;
#   halo: a maior peça da metade direita (o anel que gira atrás), num quadrado 720x720 centrado no anel;
#   flutuantes: as peças pequenas do canto de baixo à direita, cada uma num quadrado 192x192, da esquerda para a direita.
# Uso: python3 scripts/cartas/recortar-insignia-camadas.py <evento> <peça> [<selo x,y> <medalhão x,y> <placa x,y> [tol]]
#   ou: python3 scripts/cartas/recortar-insignia-camadas.py <evento> <peça> --so-camadas
#   --so-camadas (2026-12-05, para dar halo e flutuantes a uma coleção que já existe, como a do Destino com Natal): lê
#   pecas/<peça>-camadas.(jpg|png), uma folha SÓ com o anel (a maior peça) e as flutuantes, e não mexe no corpo nem nas medidas.
#   Com a MÁSCARA do Gemini (pecas/<peça>-mascara.jpg|png: a mesma folha com o selo em verde #00FF00, o medalhão em magenta
#   #FF00FF e a placa em ciano #00FFFF, desde 2026-12-05), as áreas saem dela, exatas, e os pontos não são necessários; o
#   script alinha a máscara com a arte (o Gemini às vezes desloca a edição alguns px). Sem máscara, pontos em px na folha
#   original, dentro de cada área vazia, e preenchimento a partir deles. Escreve em public/insignias/<evento>/ e imprime as medidas
#   em % da caixa (formato do BadgeFrame). Confira SEMPRE o desenho de conferência em docs/cartas/insignias/<evento>/conferencia/.
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

BOX_W, BOX_H = 480, 570
event, name = sys.argv[1], sys.argv[2]
only_layers = "--so-camadas" in sys.argv
seeds = {k: tuple(int(v) for v in sys.argv[i].split(",")) for k, i in (("seal", 3), ("med", 4), ("plate", 5))} if len(sys.argv) > 5 and not only_layers else None
tol = int(sys.argv[6]) if len(sys.argv) > 6 and not only_layers else 24
sheet = f"{name}-camadas" if only_layers else name
src = next(f for f in (f"docs/cartas/insignias/{event}/pecas/{sheet}.{e}" for e in ("jpg", "png")) if os.path.exists(f))
mask_src = None if only_layers else next((f for f in (f"docs/cartas/insignias/{event}/pecas/{name}-mascara.{e}" for e in ("jpg", "png")) if os.path.exists(f)), None)
out_dir = f"public/insignias/{event}"
check_dir = f"docs/cartas/insignias/{event}/conferencia"
os.makedirs(out_dir, exist_ok=True)
os.makedirs(check_dir, exist_ok=True)

im = Image.open(src).convert("RGB")
rgb = np.asarray(im).astype(np.float32)
H, W = rgb.shape[:2]
maxc = rgb.max(axis=2)
mask = maxc > 22
groups, count = ndi.label(ndi.binary_dilation(mask, iterations=10))
objs = ndi.find_objects(groups)
sizes = ndi.sum(mask, groups, range(1, count + 1))

def keyed(alpha_mask, fill=False):
    """Alfa pela luminância sobre o preto (fundo preto = cor * alfa), com o miolo cheio quando `fill`."""
    alpha = np.clip((maxc - 8) / 34, 0, 1)
    if fill:
        core = ndi.binary_erosion(ndi.binary_fill_holes(ndi.binary_closing(alpha_mask & mask, iterations=8)), iterations=4)
        alpha = np.where(core, 1, alpha)
    alpha = np.where(alpha_mask, alpha, 0)
    color = np.clip(rgb / np.maximum(alpha, 1e-3)[..., None], 0, 255)
    color = np.where(alpha[..., None] > 0.999, rgb, color)
    return np.dstack([color, alpha * 255]).astype(np.uint8)

def crop(rgba, box, size, square):
    y0, y1, x0, x1 = box
    piece = Image.fromarray(rgba[y0:y1, x0:x1], "RGBA")
    w, h = piece.size
    tw, th = size
    scale = min(tw / w, th / h) * (0.98 if square else 1)
    piece = piece.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
    canvas = Image.new("RGBA", size, (0, 0, 0, 0))
    ox, oy = (tw - piece.size[0]) // 2, (th - piece.size[1]) // 2
    canvas.paste(piece, (ox, oy))
    return canvas, scale, ox - x0 * scale, oy - y0 * scale

def bbox(sel):
    ys, xs = np.where(sel)
    return ys.min(), ys.max() + 1, xs.min(), xs.max() + 1

order = np.argsort(-sizes)
left = [i + 1 for i in order if (objs[i][1].start + objs[i][1].stop) / 2 < W * 0.55]
right = [i + 1 for i in order if (objs[i][1].start + objs[i][1].stop) / 2 >= W * 0.55 and sizes[i] > 400]
if only_layers:
    # Folha sem corpo: o anel é a maior peça, em qualquer lugar, e o resto são as flutuantes.
    right = [i + 1 for i in order if sizes[i] > 400]

meas = {}
if not only_layers:
    # Corpo.
    body_sel = ndi.binary_fill_holes(groups == left[0])
    body = keyed(body_sel, fill=True)
    y0, y1, x0, x1 = bbox(body_sel & mask)
    pad = 6
    box = (max(y0 - pad, 0), min(y1 + pad, H), max(x0 - pad, 0), min(x1 + pad, W))
    canvas, scale, dx, dy = crop(body, box, (BOX_W, BOX_H), False)
    canvas.save(f"{out_dir}/{name}.webp", quality=88, method=6)

    # Medidas (preenchimento a partir de cada ponto, na folha original).
    def region(seed, t):
        m = im.copy()
        ImageDraw.floodfill(m, seed, (255, 0, 255), thresh=t)
        a = np.asarray(m)
        sel = (a[:, :, 0] == 255) & (a[:, :, 1] == 0) & (a[:, :, 2] == 255)
        ys, xs = np.where(sel)
        return xs.min(), xs.max(), ys.min(), ys.max()

    def pct(x, y):
        return round((x * scale + dx) / BOX_W * 100, 2), round((y * scale + dy) / BOX_H * 100, 2)

    MASK_COLORS = {"seal": (0, 255, 0), "med": (255, 0, 255), "plate": (0, 255, 255)}

    def mask_regions():
        """Áreas pela cor chapada da máscara, já deslocadas para a arte (correlação de fase na luminância fora das áreas)."""
        mk = np.asarray(Image.open(mask_src).convert("RGB").resize((W, H))).astype(np.float32)
        flat = {k: (np.abs(mk - np.array(c)).max(axis=2) < 70) for k, c in MASK_COLORS.items()}
        keep = ~np.any(list(flat.values()), axis=0)
        la, lb = rgb.mean(axis=2) * keep, mk.mean(axis=2) * keep
        cross = np.fft.ifft2(np.fft.fft2(la) * np.conj(np.fft.fft2(lb))).real
        sy, sx = np.unravel_index(np.argmax(cross), cross.shape)
        sy, sx = (sy - H if sy > H / 2 else sy), (sx - W if sx > W / 2 else sx)
        print(f"máscara deslocada em x {sx}px, y {sy}px", file=sys.stderr)
        out = {}
        for k, sel in flat.items():
            lab, n = ndi.label(sel)
            biggest = np.argmax(ndi.sum(sel, lab, range(1, n + 1))) + 1
            ys, xs = np.where(lab == biggest)
            out[k] = (xs.min() + sx, xs.max() + sx, ys.min() + sy, ys.max() + sy)
        return out

    from_mask = mask_regions() if mask_src else None
    meas = {}
    for key in ("seal", "med", "plate"):
        ax, bx, ay, by = from_mask[key] if from_mask else region(seeds[key], tol)
        cx, cy = pct((ax + bx) / 2, (ay + by) / 2)
        w = round((bx - ax) * scale / BOX_W * 100, 2)
        h = round((by - ay) * scale / BOX_H * 100, 2)
        meas[key] = [cx, cy, w] if key != "plate" else [cx, cy, w, h]

# Halo e flutuantes.
layers = {}
if right:
    ring_id = right[0]
    ring_box = objs[ring_id - 1]
    ring_sel = np.zeros_like(mask)
    rb = (ring_box[0].start, ring_box[0].stop, ring_box[1].start, ring_box[1].stop)
    for i in right:
        o = objs[i - 1]
        cy, cx = (o[0].start + o[0].stop) / 2, (o[1].start + o[1].stop) / 2
        my, mx = (rb[1] - rb[0]) * 0.15, (rb[3] - rb[2]) * 0.15  # folga: faíscas soltas do anel entram nele
        if rb[0] - my <= cy <= rb[1] + my and rb[2] - mx <= cx <= rb[3] + mx:
            ring_sel |= groups == i
    rbox = bbox(ring_sel & mask)
    side = max(rbox[1] - rbox[0], rbox[3] - rbox[2])
    cy, cx = (rbox[0] + rbox[1]) / 2, (rbox[2] + rbox[3]) / 2
    sq = (int(cy - side / 2), int(cy + side / 2), int(cx - side / 2), int(cx + side / 2))
    ring = keyed(ring_sel)
    padded = np.zeros((H + 2 * side, W + 2 * side, 4), np.uint8)
    padded[side:side + H, side:side + W] = ring
    canvas, *_ = crop(padded, tuple(v + side for v in sq), (720, 720), True)
    canvas.save(f"{out_dir}/{name}-halo.webp", quality=86, method=6)
    layers["halo"] = f"/insignias/{event}/{name}-halo.webp"
    small = [i for i in right if i != ring_id and not (ring_sel & (groups == i)).any()]
    small.sort(key=lambda i: objs[i - 1][1].start)
    floats = []
    for k, i in enumerate(small):
        sel = groups == i
        fb = bbox(sel & mask)
        side = max(fb[1] - fb[0], fb[3] - fb[2]) + 16
        cy, cx = (fb[0] + fb[1]) / 2, (fb[2] + fb[3]) / 2
        sq = (int(cy - side / 2), int(cy + side / 2), int(cx - side / 2), int(cx + side / 2))
        piece = keyed(sel)
        padded = np.zeros((H + 2 * side, W + 2 * side, 4), np.uint8)
        padded[side:side + H, side:side + W] = piece
        canvas, *_ = crop(padded, tuple(v + side for v in sq), (192, 192), True)
        canvas.save(f"{out_dir}/{name}-flutuante-{k + 1}.webp", quality=86, method=6)
        floats.append(f"/insignias/{event}/{name}-flutuante-{k + 1}.webp")
    if floats:
        layers["floaters"] = floats

if not only_layers:
    # Conferência: o corpo sobre cinza, com as medidas desenhadas.
    check = Image.new("RGBA", (BOX_W, BOX_H), (70, 70, 70, 255))
    body_img = Image.open(f"{out_dir}/{name}.webp")
    check.alpha_composite(body_img)
    d = ImageDraw.Draw(check)
    for key, v in meas.items():
        cx, cy = v[0] / 100 * BOX_W, v[1] / 100 * BOX_H
        w = v[2] / 100 * BOX_W
        h = v[3] / 100 * BOX_H if key == "plate" else w
        d.rectangle((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), outline=(0, 255, 0, 255), width=2)
    check.save(f"{check_dir}/{name}.png")
print(json.dumps({"name": name, **meas, **layers}))
