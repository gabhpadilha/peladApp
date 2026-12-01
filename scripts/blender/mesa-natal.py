"""Mesa tática de Natal (tema `natal`, dezembro): fundo do campo visto de cima, fotorrealista (Cycles).

Gramado verde-pinheiro com listras leves e o miolo escuro e limpo (o 1-2-1 do futsal põe cartas no centro e nas
laterais do meio). Enfeites só nas bordas e nos cantos: galhos de pinheiro com bolas de Natal (metal, vidro, glitter)
nos cantos de cima, caixinhas de presente com laço nos cantos de baixo, neve acumulada (volume, brilho, montinhos) nos
quatro cantos e na borda de baixo, e um cordão de pisca-pisca em cima e embaixo.

O pisca-pisca pisca de verdade, sem vídeo: a cena é renderizada com as lâmpadas fracas (`pass=base`) e com cada grupo
de lâmpadas aceso (`pass=A`, `B` e `C`, sempre um grupo por vez, mesma câmera e mesma semente). `pass=compose` aplica
o halo (bloom) e grava a base e uma camada transparente por grupo, alinhadas pixel a pixel: o app sobrepõe as camadas
e anima só a opacidade. A camada é montada para que `base · (1 − α) + cor · α` dê exatamente o render aceso.

    python mesa-natal.py -- pass=base rx=800 ry=1480 samples=48 out=/tmp/natal
    python mesa-natal.py -- pass=A    rx=800 ry=1480 samples=48 out=/tmp/natal     (e B, C)
    python mesa-natal.py -- pass=compose src=/tmp/natal out=public/mesa

Teste rápido: rx=400 ry=740 samples=12. `pass=all` renderiza base, A, B e C em sequência.
"""
import math, sys, os, time, random, json

ARGS = dict(a.split('=') for a in sys.argv[sys.argv.index('--') + 1:]) if '--' in sys.argv else {}
RES_X = int(ARGS.get('rx', 400)); RES_Y = int(ARGS.get('ry', 740)); SAMPLES = int(ARGS.get('samples', 16))
OUT = ARGS.get('out', '/tmp/natal'); PASS = ARGS.get('pass', 'base')
GROUPS = ('A', 'B', 'C')

# Campo: x de -5 a 5, y de -9.25 (embaixo) a 9.25 (em cima); a câmera enquadra exatamente isso (800 x 1480).
HW, HH = 5.0, 9.25


# ------------------------------------------------------------------ composição (sem cena)
def compose():
    import numpy as np
    from PIL import Image
    src = ARGS['src']; out = ARGS.get('out', 'public/mesa'); os.makedirs(out, exist_ok=True)
    W_OUT, H_OUT = int(ARGS.get('wx', 800)), int(ARGS.get('wy', 1480))
    meta = json.load(open(os.path.join(src, 'bulbs.json')))

    def load(name):
        im = Image.open(os.path.join(src, f'{name}.png')).convert('RGB')
        if im.size != (W_OUT, H_OUT):
            im = im.resize((W_OUT, H_OUT), Image.LANCZOS)
        return np.asarray(im, dtype=np.float32) / 255.0

    def box(a, k, axis):
        # média móvel de largura 2k+1 (somas acumuladas), com a borda repetida
        pad = [(0, 0)] * a.ndim; pad[axis] = (k + 1, k)
        c = np.cumsum(np.pad(a, pad, mode='edge'), axis=axis)
        hi = np.take(c, range(2 * k + 1, c.shape[axis]), axis=axis); lo = np.take(c, range(0, c.shape[axis] - 2 * k - 1), axis=axis)
        return (hi - lo) / (2 * k + 1)

    def blur(a, r):
        # três médias móveis seguidas ≈ desfoque gaussiano de desvio r
        k = max(1, int(round(r * 0.8)))
        for _ in range(3):
            a = box(box(a, k, 0), k, 1)
        return a

    def bloom(img):
        # Halo das lâmpadas: o que passa de um limiar vira brilho espalhado em três raios (como a lente faz).
        hi = np.clip(img - 0.8, 0, None)
        return np.clip(img + 0.8 * blur(hi, 3) + 0.7 * blur(hi, 9) + 0.5 * blur(hi, 22), 0, 1)

    base = bloom(load('base'))
    Image.fromarray((base * 255 + 0.5).astype(np.uint8)).save(os.path.join(out, 'natal.webp'), quality=84, method=6)
    yy, xx = np.mgrid[0:H_OUT, 0:W_OUT]
    for g in GROUPS:
        on = bloom(load(g))
        d = np.clip(on - base, 0, None)
        # Só perto das lâmpadas do grupo: fora delas a diferença é ruído de amostragem.
        near = np.zeros((H_OUT, W_OUT), np.float32)
        for (u, v) in meta[g]:
            px, py = u * W_OUT, (1 - v) * H_OUT
            r = np.hypot(xx - px, yy - py)
            near = np.maximum(near, np.clip((150 - r) / 70, 0, 1))
        d *= near[..., None]
        d[d.max(-1) < 2.5 / 255] = 0
        # base·(1−α) + cor·α = base + d  →  α = max(d / (1 − base)), cor = base + d / α
        a = np.clip((d / np.clip(1 - base, 1e-3, None)).max(-1), 0, 1)
        col = np.where(a[..., None] > 0, base + d / np.clip(a[..., None], 1e-4, None), 0)
        rgba = np.dstack([np.clip(col, 0, 1), a])
        Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA').save(
            os.path.join(out, f'natal-luzes-{g.lower()}.webp'), quality=82, alpha_quality=90, method=6)
    for f in ['natal.webp'] + [f'natal-luzes-{g.lower()}.webp' for g in GROUPS]:
        print(f, os.path.getsize(os.path.join(out, f)) // 1024, 'KB')


if PASS == 'compose':
    compose(); sys.exit(0)

# ------------------------------------------------------------------ cena
import bpy, bmesh
from mathutils import Vector, noise
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render_device import setup_device

random.seed(12)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def mat(n):
    m = bpy.data.materials.new(n); m.use_nodes = True; return m, m.node_tree.nodes['Principled BSDF']


def link(o, m):
    o.data.materials.append(m); return o


def new_obj(name, me):
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); return o


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def sstep(e0, e1, x):
    t = min(max((x - e0) / (e1 - e0), 0.0), 1.0); return t * t * (3 - 2 * t)


# ---- gramado verde-pinheiro, listras leves no sentido do comprimento
gm, gb = mat('Gramado'); nt = gm.node_tree
tc = nt.nodes.new('ShaderNodeTexCoord')
wave = nt.nodes.new('ShaderNodeTexWave'); wave.wave_type = 'BANDS'; wave.bands_direction = 'Y'; wave.wave_profile = 'SAW'
wave.inputs['Scale'].default_value = 0.0; wave.inputs['Distortion'].default_value = 0.0
# listras: faixas de 1.85 m alternando o sentido do corte (claro/escuro)
sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sep.inputs[0])
mth = nt.nodes.new('ShaderNodeMath'); mth.operation = 'DIVIDE'; mth.inputs[1].default_value = 1.85; nt.links.new(sep.outputs['Y'], mth.inputs[0])
flo = nt.nodes.new('ShaderNodeMath'); flo.operation = 'FLOOR'; nt.links.new(mth.outputs[0], flo.inputs[0])
mod = nt.nodes.new('ShaderNodeMath'); mod.operation = 'FLOORED_MODULO'; mod.inputs[1].default_value = 2; nt.links.new(flo.outputs[0], mod.inputs[0])
n_g = nt.nodes.new('ShaderNodeTexNoise'); n_g.inputs['Scale'].default_value = 3.0; n_g.inputs['Detail'].default_value = 6; nt.links.new(tc.outputs['Object'], n_g.inputs['Vector'])
ramp = nt.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (0.002, 0.016, 0.007, 1); ramp.color_ramp.elements[1].color = (0.007, 0.042, 0.018, 1)
mixf = nt.nodes.new('ShaderNodeMath'); mixf.operation = 'MULTIPLY_ADD'; mixf.inputs[1].default_value = 0.3; nt.links.new(mod.outputs[0], mixf.inputs[0]); nt.links.new(n_g.outputs['Fac'], mixf.inputs[2])
nt.links.new(mixf.outputs[0], ramp.inputs['Fac']); nt.links.new(ramp.outputs[0], gb.inputs['Base Color'])
gb.inputs['Roughness'].default_value = 0.85; gb.inputs['Sheen Weight'].default_value = 0.4; gb.inputs['Sheen Tint'].default_value = (0.3, 0.6, 0.4, 1)
# fibras da grama sintética (relevo fino)
n_f = nt.nodes.new('ShaderNodeTexNoise'); n_f.inputs['Scale'].default_value = 220; n_f.inputs['Detail'].default_value = 2; nt.links.new(tc.outputs['Object'], n_f.inputs['Vector'])
bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.35; bump.inputs['Distance'].default_value = 0.004
nt.links.new(n_f.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], gb.inputs['Normal'])
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0)); gr = bpy.context.active_object; gr.scale = (2 * HW + 4, 2 * HH + 4, 1); link(gr, gm)


# ---- neve: um único terreno com montinhos nos cantos e na borda de baixo
def snow_mask(x, y):
    m = 0.0
    for cx, cy, R in ((-HW, HH, 2.1), (HW, HH, 2.3), (-HW, -HH, 3.6), (HW, -HH, 3.4)):
        r = math.hypot(x - cx, y - cy) + 0.55 * noise.noise(Vector((x * 0.7, y * 0.7, 3.1)))
        m = max(m, sstep(R, R * 0.25, r))
    edge_b = (y + HH) + 0.45 * noise.noise(Vector((x * 0.9, 0.0, 7.7))) + 0.2 * noise.noise(Vector((x * 3.1, 0.0, 1.3)))
    m = max(m, 0.8 * sstep(1.55, 0.25, edge_b))
    edge_t = (HH - y) + 0.25 * noise.noise(Vector((x * 1.1, 0.0, 4.4)))
    m = max(m, 0.45 * sstep(0.6, 0.05, edge_t))
    for sx in (-1, 1):
        edge_s = (HW - sx * x) + 0.2 * noise.noise(Vector((0.0, y * 0.9, 9.9)))
        edge_s += 0.25 * noise.noise(Vector((0.0, y * 2.7, 5.5)))
        m = max(m, 0.3 * sstep(0.32, -0.05, edge_s))
    return m


def snow_height(x, y):
    m = snow_mask(x, y)
    if m <= 0:
        return -0.03
    lumps = (0.22 * noise.noise(Vector((x * 1.6, y * 1.6, 0.5))) + 0.1 * noise.noise(Vector((x * 5.0, y * 5.0, 2.0)))
             + 0.05 * noise.noise(Vector((x * 13.0, y * 13.0, 6.0))))
    return 0.75 * m ** 1.4 * (1 + lumps) - 0.03 + 0.04 * m


NX, NY = 260, 480
me = bpy.data.meshes.new('Neve'); bm = bmesh.new()
grid = []
for j in range(NY + 1):
    y = -HH - 0.3 + (2 * HH + 0.6) * j / NY; row = []
    for i in range(NX + 1):
        x = -HW - 0.3 + (2 * HW + 0.6) * i / NX
        row.append(bm.verts.new((x, y, snow_height(x, y))))
    grid.append(row)
for j in range(NY):
    for i in range(NX):
        zs = (grid[j][i].co.z, grid[j][i + 1].co.z, grid[j + 1][i].co.z, grid[j + 1][i + 1].co.z)
        if max(zs) > -0.02:
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
bm.verts.ensure_lookup_table()
for v in [v for v in bm.verts if not v.link_faces]:
    bm.verts.remove(v)
bm.to_mesh(me); bm.free(); snow = smooth(new_obj('Neve', me))
sm, sb = mat('Neve'); nt = sm.node_tree
sb.inputs['Base Color'].default_value = (0.62, 0.67, 0.75, 1); sb.inputs['Roughness'].default_value = 0.55
sb.inputs['Subsurface Weight'].default_value = 0.6; sb.inputs['Subsurface Radius'].default_value = (0.35, 0.55, 1.0); sb.inputs['Subsurface Scale'].default_value = 0.06
tc = nt.nodes.new('ShaderNodeTexCoord')
nb = nt.nodes.new('ShaderNodeTexNoise'); nb.inputs['Scale'].default_value = 45; nb.inputs['Detail'].default_value = 8; nt.links.new(tc.outputs['Object'], nb.inputs['Vector'])
nb2 = nt.nodes.new('ShaderNodeTexNoise'); nb2.inputs['Scale'].default_value = 9; nb2.inputs['Detail'].default_value = 4; nt.links.new(tc.outputs['Object'], nb2.inputs['Vector'])
hm = nt.nodes.new('ShaderNodeMath'); hm.operation = 'MULTIPLY_ADD'; hm.inputs[1].default_value = 2.5; nt.links.new(nb2.outputs['Fac'], hm.inputs[0]); nt.links.new(nb.outputs['Fac'], hm.inputs[2])
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.55; bp.inputs['Distance'].default_value = 0.01
nt.links.new(hm.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], sb.inputs['Normal'])
# cristais: células minúsculas que viram espelho com normal aleatória (o brilho da neve)
vor = nt.nodes.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 650; nt.links.new(tc.outputs['Object'], vor.inputs['Vector'])
hv = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(vor.outputs['Color'], hv.inputs[0])
gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.86; nt.links.new(hv.outputs[0], gt.inputs[0])
nrm = nt.nodes.new('ShaderNodeVectorMath'); nrm.operation = 'MULTIPLY_ADD'; nrm.inputs[1].default_value = (2, 2, 2); nrm.inputs[2].default_value = (-1, -1, 1.2)
nt.links.new(vor.outputs['Color'], nrm.inputs[0])
nrm2 = nt.nodes.new('ShaderNodeVectorMath'); nrm2.operation = 'NORMALIZE'; nt.links.new(nrm.outputs[0], nrm2.inputs[0])
gl = nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.03; gl.inputs['Color'].default_value = (1, 1, 1, 1)
nt.links.new(nrm2.outputs[0], gl.inputs['Normal'])
mx = nt.nodes.new('ShaderNodeMixShader'); out = nt.nodes['Material Output']
nt.links.new(gt.outputs[0], mx.inputs[0]); nt.links.new(sb.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs['Surface'])
link(snow, sm)
# montinhos e torrões soltos por cima da neve
cme = bpy.data.meshes.new('Torroes'); bm = bmesh.new()
from mathutils import Matrix
for k in range(1400):
    x = random.uniform(-HW, HW); y = random.uniform(-HH, HH); mk = snow_mask(x, y)
    if mk < random.uniform(0.15, 0.9):
        continue
    r = random.uniform(0.03, 0.12) * (0.6 + mk)
    z = snow_height(x, y)
    mtx = Matrix.Translation((x, y, z - r * 0.25)) @ Matrix.Diagonal((1.0, random.uniform(0.7, 1.2), random.uniform(0.45, 0.7), 1))
    res = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r, matrix=mtx)
    for v in res['verts']:
        v.co += Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))) * r * 0.18
bm.to_mesh(cme); bm.free(); link(smooth(new_obj('Torroes', cme)), sm)

# flocos soltos caídos no gramado, perto das bordas (bem pequenos)
fm, fb = mat('Floco'); fb.inputs['Base Color'].default_value = (0.9, 0.93, 1.0, 1); fb.inputs['Roughness'].default_value = 0.4
fme = bpy.data.meshes.new('Flocos'); bm = bmesh.new()
for k in range(700):
    x = random.uniform(-HW, HW); y = random.uniform(-HH, HH)
    edge = min(HW - abs(x), HH - abs(y))
    if edge > random.uniform(0.2, 1.6) or snow_mask(x, y) > 0.05:
        continue
    r = random.uniform(0.012, 0.03)
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r, matrix=__import__('mathutils').Matrix.Translation((x, y, r * 0.4)))
bm.to_mesh(fme); bm.free(); link(smooth(new_obj('Flocos', fme)), fm)


# ---- galhos de pinheiro nos cantos de cima
def pine_branch(bm, p0, ang, length, droop=0.0, rnd=None):
    rnd = rnd or random
    steps = int(length / 0.022)
    d = Vector((math.cos(ang), math.sin(ang), 0))
    side = Vector((-d.y, d.x, 0))
    for s in range(steps):
        t = s / steps; c = p0 + d * (length * t) + side * (droop * math.sin(t * math.pi))
        c.z = snow_height(c.x, c.y) + 0.16 + 0.05 * math.sin(t * 9)
        nl = 0.27 * (1 - 0.5 * t) + 0.05
        for k in range(14):
            a = rnd.uniform(0, 2 * math.pi)
            dirn = (d * rnd.uniform(0.35, 0.8) + side * math.cos(a) + Vector((0, 0, 0.8 * math.sin(a)))).normalized()
            tip = c + dirn * nl * rnd.uniform(0.75, 1.1)
            w = 0.008
            perp = dirn.cross(Vector((0, 0, 1))).normalized() * w if abs(dirn.z) < 0.95 else Vector((w, 0, 0))
            v1 = bm.verts.new(c + perp); v2 = bm.verts.new(c - perp); v3 = bm.verts.new(tip)
            v4 = bm.verts.new(c + Vector((0, 0, w)))
            bm.faces.new((v1, v2, v3)); bm.faces.new((v2, v4, v3)); bm.faces.new((v4, v1, v3))
    # galho (tronco fino)
    bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=0.022, radius2=0.01, depth=length,
                          matrix=__import__('mathutils').Matrix.Translation(p0 + d * length / 2 + Vector((0, 0, snow_height(p0.x, p0.y) + 0.15))) @
                          d.to_track_quat('Z', 'Y').to_matrix().to_4x4())


pm, pb = mat('Pinheiro'); pb.inputs['Base Color'].default_value = (0.02, 0.1, 0.035, 1); pb.inputs['Roughness'].default_value = 0.45
pb.inputs['Subsurface Weight'].default_value = 0.15; pb.inputs['Subsurface Radius'].default_value = (0.2, 0.6, 0.2); pb.inputs['Subsurface Scale'].default_value = 0.02
pb.inputs['Coat Weight'].default_value = 0.3; pb.inputs['Coat Roughness'].default_value = 0.25
pme = bpy.data.meshes.new('Pinheiro'); bm = bmesh.new()
for sx in (-1, 1):
    corner = Vector((sx * (HW + 0.2), HH + 0.2, 0))
    for ang, ln, dr in ((-20, 4.0, 0.3), (-38, 3.4, -0.25), (-55, 3.0, 0.2), (-72, 2.7, -0.2), (-8, 3.0, -0.15), (-88, 2.3, 0.1), (-30, 2.0, 0.15), (-63, 1.8, -0.1)):
        # canto esquerdo: aponta para a direita/baixo; canto direito: espelhado
        dirv = Vector((math.cos(math.radians(ang)), math.sin(math.radians(ang)), 0))
        if sx > 0:
            dirv.x = -dirv.x
        pine_branch(bm, corner.copy(), math.atan2(dirv.y, dirv.x), ln, dr)
bm.to_mesh(pme); bm.free(); link(new_obj('Pinheiro', pme), pm)


# ---- bolas de Natal sobre os galhos (cantos de cima)
def orn_mat(kind, col):
    m, b = mat('Bola-' + kind)
    b.inputs['Base Color'].default_value = (*col, 1)
    if kind == 'metal':
        b.inputs['Metallic'].default_value = 1.0; b.inputs['Roughness'].default_value = 0.1
    elif kind == 'acetinada':
        b.inputs['Metallic'].default_value = 1.0; b.inputs['Roughness'].default_value = 0.34
    elif kind == 'vidro':      # vidro colorido com laca por cima (candy)
        b.inputs['Metallic'].default_value = 0.0; b.inputs['Roughness'].default_value = 0.02
        b.inputs['Transmission Weight'].default_value = 0.0; b.inputs['Coat Weight'].default_value = 1.0
        b.inputs['Coat Roughness'].default_value = 0.0; b.inputs['Coat Tint'].default_value = (*col, 1)
        b.inputs['Specular IOR Level'].default_value = 0.8
    elif kind == 'glitter':
        b.inputs['Metallic'].default_value = 1.0; b.inputs['Roughness'].default_value = 0.22
        nt = m.node_tree; v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 320
        bpn = nt.nodes.new('ShaderNodeBump'); bpn.inputs['Strength'].default_value = 0.9; bpn.inputs['Distance'].default_value = 0.002
        nt.links.new(v.outputs['Distance'], bpn.inputs['Height']); nt.links.new(bpn.outputs['Normal'], b.inputs['Normal'])
    return m


RED, GOLD, GREEN, WINE = (0.55, 0.012, 0.02), (1.0, 0.66, 0.24), (0.02, 0.22, 0.06), (0.3, 0.005, 0.02)
cap_m, cap_b = mat('Tampa'); cap_b.inputs['Base Color'].default_value = (0.95, 0.75, 0.4, 1); cap_b.inputs['Metallic'].default_value = 1; cap_b.inputs['Roughness'].default_value = 0.25
ORN = [  # x, y, raio, tipo, cor (canto esquerdo; o direito é espelhado com outra combinação)
    (-4.15, 7.85, 0.52, 'metal', RED), (-3.05, 8.35, 0.4, 'glitter', GOLD), (-4.45, 6.5, 0.36, 'vidro', GREEN),
    (-2.25, 7.6, 0.3, 'acetinada', WINE), (-3.4, 6.95, 0.27, 'metal', GOLD), (-1.95, 8.75, 0.22, 'vidro', RED),
]
ORN_R = [
    (4.1, 7.75, 0.5, 'vidro', GREEN), (3.0, 8.4, 0.38, 'metal', GOLD), (4.4, 6.45, 0.34, 'glitter', RED),
    (2.3, 7.55, 0.29, 'metal', RED), (3.35, 6.9, 0.27, 'acetinada', GOLD), (1.95, 8.7, 0.21, 'metal', GREEN),
]
for (x, y, r, kind, col) in ORN + ORN_R:
    z = snow_height(x, y) + r * 0.92 + 0.1
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=24, location=(x, y, z))
    o = smooth(bpy.context.active_object); link(o, orn_mat(kind, col))
    # tampa + argola (apontando para a borda de cima, de onde ela veio pendurada)
    up = Vector((random.uniform(-0.3, 0.3), 1.0, 0.25)).normalized()
    cpos = Vector((x, y, z)) + up * r * 0.97
    bpy.ops.mesh.primitive_cylinder_add(radius=r * 0.2, depth=r * 0.2, location=cpos, vertices=24)
    c = bpy.context.active_object; c.rotation_euler = up.to_track_quat('Z', 'Y').to_euler(); link(smooth(c), cap_m)
    bpy.ops.mesh.primitive_torus_add(major_radius=r * 0.09, minor_radius=r * 0.018, location=cpos + up * r * 0.16)
    t = bpy.context.active_object; t.rotation_euler = (up.to_track_quat('Y', 'Z')).to_euler(); link(smooth(t), cap_m)
    # fio dourado subindo até a borda de cima
    p1 = cpos + up * r * 0.22; p2 = Vector((x + random.uniform(-0.2, 0.2), HH + 0.5, 0.9))
    dv = p2 - p1
    bpy.ops.mesh.primitive_cylinder_add(radius=0.006, depth=dv.length, location=(p1 + p2) / 2, vertices=6)
    s = bpy.context.active_object; s.rotation_euler = dv.to_track_quat('Z', 'Y').to_euler(); link(s, cap_m)


# ---- presentes nos cantos de baixo
def ribbon_loop(base, d, L, H, w, m):
    """Alça do laço: fita (largura 2w) dando uma volta em pé, inclinada para fora, mais estreita no nó."""
    d = d.normalized(); side = Vector((-d.y, d.x, 0)); up = (Vector((0, 0, 1)) * 0.85 + d * 0.35).normalized()
    bm_ = bmesh.new(); prev = None; first = None; N = 48
    for k in range(N):
        th = 2 * math.pi * k / N
        x = L * (1 - math.cos(th)) / 2; z = H * (0.55 * math.sin(th) + 0.45 * (1 - math.cos(th)) / 2) + 0.02
        ww = w * (0.45 + 0.55 * math.sin(th / 2) ** 0.7)
        c = base + d * x + up * z
        pair = (bm_.verts.new(c + side * ww), bm_.verts.new(c - side * ww))
        if prev:
            bm_.faces.new((prev[0], prev[1], pair[1], pair[0]))
        else:
            first = pair
        prev = pair
    bm_.faces.new((prev[0], prev[1], first[1], first[0]))
    me_ = bpy.data.meshes.new('Laco'); bm_.to_mesh(me_); bm_.free(); o = smooth(new_obj('Laco', me_))
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = 0.012; o.modifiers.new('sub', 'SUBSURF').levels = 1
    link(o, m); return o


def ribbon_tail(base, d, L, w, m):
    """Ponta da fita caída sobre a caixa, com leve ondulação e o corte em V."""
    d = d.normalized(); side = Vector((-d.y, d.x, 0)); bm_ = bmesh.new(); rows = []; N = 16
    for k in range(N + 1):
        t = k / N; c = base + d * (L * t) + Vector((0, 0, 0.03 + 0.02 * math.sin(t * 7)))
        rows.append((bm_.verts.new(c + side * w), bm_.verts.new(c - side * w)))
    tip = bm_.verts.new(base + d * (L - 0.07) + Vector((0, 0, 0.03 + 0.02 * math.sin(7))))
    for k in range(N - 1):
        bm_.faces.new((rows[k][0], rows[k][1], rows[k + 1][1], rows[k + 1][0]))
    bm_.faces.new((rows[N - 1][0], rows[N - 1][1], rows[N][1], tip, rows[N][0]))
    me_ = bpy.data.meshes.new('Ponta'); bm_.to_mesh(me_); bm_.free(); o = smooth(new_obj('Ponta', me_))
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = 0.01; link(o, m); return o


def gift(x, y, sx_, sy_, sz, rotz, paper, ribbon):
    zb = max(snow_height(x, y) - 0.25, -0.02)
    loc = Vector((x, y, zb + sz / 2))
    rot = (0, 0, math.radians(rotz))
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); b_ = bpy.context.active_object; b_.scale = (sx_, sy_, sz)
    bv = b_.modifiers.new('bv', 'BEVEL'); bv.width = 0.025; bv.segments = 3; link(b_, paper)
    # fitas em cruz (passando pelas laterais e pelo topo)
    for (fx, fy) in ((sx_ + 0.02, 0.13), (0.13, sy_ + 0.02)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); f = bpy.context.active_object; f.scale = (fx, fy, sz + 0.02)
        link(f, ribbon)
    # laço: duas alças (toros achatados), o nó e as pontas
    top = loc + Vector((0, 0, sz / 2 + 0.01))
    for side in (-1, 1):
        a = math.radians(rotz + 35 + (0 if side > 0 else 180))
        ribbon_loop(top, Vector((math.cos(a), math.sin(a), 0)), 0.42, 0.3, 0.07, ribbon)
        a2 = math.radians(rotz - 60 + (0 if side > 0 else 180))
        ribbon_tail(top, Vector((math.cos(a2), math.sin(a2), 0)), 0.5, 0.055, ribbon)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.085, location=top + Vector((0, 0, 0.06))); kn = bpy.context.active_object; kn.scale = (1, 1, 0.7); link(smooth(kn), ribbon)


def paper_mat(name, c1, c2, pattern):
    m, b = mat(name); nt = m.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord')
    if pattern == 'listras':
        tx = nt.nodes.new('ShaderNodeTexWave'); tx.wave_type = 'BANDS'; tx.bands_direction = 'DIAGONAL'; tx.inputs['Scale'].default_value = 7
        fac = tx.outputs['Fac']
    else:   # bolinhas
        tx = nt.nodes.new('ShaderNodeTexVoronoi'); tx.inputs['Scale'].default_value = 9
        lt = nt.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = 0.22
        nt.links.new(tx.outputs['Distance'], lt.inputs[0]); fac = lt.outputs[0]
    nt.links.new(tc.outputs['Object'], tx.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*c1, 1); cr.color_ramp.elements[1].color = (*c2, 1)
    cr.color_ramp.elements[0].position = 0.48; cr.color_ramp.elements[1].position = 0.52
    nt.links.new(fac, cr.inputs['Fac']); nt.links.new(cr.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.32; b.inputs['Coat Weight'].default_value = 0.35; b.inputs['Coat Roughness'].default_value = 0.15
    return m


def ribbon_mat(name, col, metal):
    m, b = mat(name); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = 0.22 if metal else 0.3
    b.inputs['Metallic'].default_value = 1.0 if metal else 0.0; b.inputs['Anisotropic'].default_value = 0.6
    b.inputs['Sheen Weight'].default_value = 0.0 if metal else 0.6; return m


p_red = paper_mat('Papel-vermelho', (0.42, 0.01, 0.015), (0.62, 0.03, 0.03), 'listras')
p_green = paper_mat('Papel-verde', (0.012, 0.13, 0.04), (0.85, 0.82, 0.75), 'bolinhas')
p_gold = paper_mat('Papel-dourado', (0.7, 0.45, 0.12), (0.55, 0.32, 0.08), 'listras')
p_white = paper_mat('Papel-branco', (0.8, 0.8, 0.78), (0.55, 0.02, 0.03), 'bolinhas')
r_gold = ribbon_mat('Fita-dourada', (1.0, 0.7, 0.28), True)
r_red = ribbon_mat('Fita-vermelha', (0.5, 0.01, 0.02), False)
r_white = ribbon_mat('Fita-branca', (0.85, 0.85, 0.85), False)
gift(-3.75, -7.7, 1.45, 1.35, 1.0, 12, p_red, r_gold)
gift(-2.35, -8.4, 0.95, 0.9, 0.7, -18, p_green, r_red)
gift(-4.35, -5.95, 0.8, 0.8, 0.6, 30, p_gold, r_white)
gift(3.7, -7.75, 1.4, 1.4, 0.95, -10, p_white, r_red)
gift(2.3, -8.45, 0.9, 0.95, 0.65, 22, p_gold, r_red)
gift(4.35, -6.0, 0.85, 0.75, 0.55, -35, p_green, r_gold)


# ---- pisca-pisca: fio com lâmpadas em cima e embaixo, cada lâmpada num grupo (A, B, C)
BULB_COLS = [(1.0, 0.06, 0.03), (1.0, 0.55, 0.08), (0.05, 1.0, 0.15), (0.1, 0.3, 1.0), (1.0, 0.75, 0.45)]
wire_m, wire_b = mat('Fio'); wire_b.inputs['Base Color'].default_value = (0.01, 0.04, 0.015, 1); wire_b.inputs['Roughness'].default_value = 0.35
sock_m, sock_b = mat('Soquete'); sock_b.inputs['Base Color'].default_value = (0.015, 0.06, 0.02, 1); sock_b.inputs['Roughness'].default_value = 0.4
bulb_mats = {}
LIT = {'base': 0.0}


def bulb_mat(ci, g):
    key = (ci, g)
    if key in bulb_mats:
        return bulb_mats[key]
    col = BULB_COLS[ci]; on = PASS == g
    m, b = mat(f'Lampada-{ci}-{g}')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = 0.08
    b.inputs['Transmission Weight'].default_value = 0.6; b.inputs['Coat Weight'].default_value = 1.0
    b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = 90.0 if on else 0.55
    bulb_mats[key] = m; return m


def string_path(y0, sag, zfun, n=400):
    """Fio que vai de um lado ao outro em arcos (preso em pregos a cada ~1.7 m)."""
    pts = []
    for k in range(n + 1):
        t = k / n; x = -HW - 0.3 + (2 * HW + 0.6) * t
        ph = (x + HW + 0.3) / 1.72
        y = y0 + sag * abs(math.sin(math.pi * ph))
        pts.append(Vector((x, y, zfun(x, y))))
    return pts


bulbs = {g: [] for g in GROUPS}
cam_pts = {g: [] for g in GROUPS}
bulb_i = 0
for (y0, sag) in ((HH - 0.28, -0.42), (-HH + 0.3, 0.42)):
    pts = string_path(y0, sag, lambda x, y: max(snow_height(x, y), 0) + 0.06)
    cu = bpy.data.curves.new('Fio', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.014; cu.bevel_resolution = 3
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, v in zip(sp.points, pts):
        p.co = (v.x, v.y, v.z, 1)
    co = new_obj('Fio', cu); co.data.materials.append(wire_m)
    # lâmpadas a cada ~0.42 m de fio
    acc = 0.0; nxt = 0.15
    for k in range(1, len(pts)):
        seg = (pts[k] - pts[k - 1]).length; acc += seg
        if acc < nxt:
            continue
        nxt += 0.42
        p = pts[k]; tang = (pts[min(k + 1, len(pts) - 1)] - pts[k - 1]).normalized()
        out_dir = Vector((-tang.y, tang.x, 0)) * (1 if (bulb_i % 2) else -1)
        dirn = (out_dir + tang * random.uniform(-0.4, 0.4) + Vector((0, 0, 0.35))).normalized()
        g = GROUPS[bulb_i % 3]; ci = (bulb_i * 2 + bulb_i // 5) % len(BULB_COLS)
        sock = p + dirn * 0.05
        bpy.ops.mesh.primitive_cylinder_add(radius=0.035, depth=0.09, location=sock, vertices=16)
        so = bpy.context.active_object; so.rotation_euler = dirn.to_track_quat('Z', 'Y').to_euler(); link(smooth(so), sock_m)
        bc = p + dirn * 0.2
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.066, location=bc, segments=24, ring_count=12)
        bo = bpy.context.active_object; bo.scale = (1, 1, 1.8); bo.rotation_euler = dirn.to_track_quat('Z', 'Y').to_euler()
        link(smooth(bo), bulb_mat(ci, g))
        # luz que a lâmpada joga na neve e no gramado
        L = bpy.data.lights.new('Luz', 'POINT'); L.color = BULB_COLS[ci]; L.shadow_soft_size = 0.05
        L.energy = 7.0 if PASS == g else 0.25
        lo = new_obj('Luz', L); lo.location = bc
        bulbs[g].append(bc.copy()); bulb_i += 1

# ---- luz da cena: chave quente de cima à esquerda, preenchimento frio, e o miolo mais escuro
def area(name, loc, target, energy, size, col):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = energy; L.size = size; L.color = col
    o = new_obj(name, L); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False; o.visible_glossy = True; return o


area('Chave', (-13, 7, 6), (-2, 3, 0), 2600, 4, (1.0, 0.8, 0.6))
area('Preench', (12, -11, 7), (2, -5, 0), 1300, 5, (0.55, 0.68, 1.0))
area('Cima', (0, 0, 16), (0, 0, 0), 60, 14, (0.7, 0.85, 0.75))
for (x, y) in ((-4.2, 8.0), (4.2, 8.0), (-3.6, -7.6), (3.6, -7.6)):
    S = bpy.data.lights.new('Spot', 'SPOT'); S.energy = 300; S.spot_size = math.radians(40); S.spot_blend = 0.9; S.color = (1.0, 0.9, 0.78); S.shadow_soft_size = 0.6
    o = new_obj('Spot', S); o.location = (x * 1.1, y * 1.05, 8); o.rotation_euler = (Vector((x, y, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()

# ---- câmera de cima (enquadra o campo inteiro: 10 x 18.5)
cam = bpy.data.cameras.new('Cam'); cam.lens = 72; cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36
co = new_obj('Cam', cam); co.location = (0, 0, 20.0); co.rotation_euler = (0, 0, 0); scene.camera = co
scene.render.resolution_x = RES_X; scene.render.resolution_y = RES_Y

w = bpy.data.worlds.new('W'); scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.01, 0.014, 0.02, 1)
scene.render.engine = 'CYCLES'; cy = scene.cycles; setup_device(scene, ARGS); cy.samples = SAMPLES; cy.seed = 7
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 8; cy.transmission_bounces = 8; cy.sample_clamp_indirect = 6.0
scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGB'
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; scene.view_settings.exposure = float(ARGS.get('exp', 0.0))
scene.frame_set(1)
os.makedirs(OUT, exist_ok=True)
meta = {g: [[round(v, 5) for v in world_to_camera_view(scene, co, p)[:2]] for p in bulbs[g]] for g in GROUPS}
json.dump(meta, open(os.path.join(OUT, 'bulbs.json'), 'w'))
print('lampadas', {g: len(bulbs[g]) for g in GROUPS}, flush=True)
t0 = time.time(); scene.render.filepath = os.path.join(OUT, f'{PASS}.png'); bpy.ops.render.render(write_still=True)
print('RENDER', PASS, round(time.time() - t0, 1), 's', flush=True)
