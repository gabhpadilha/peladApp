"""T1: renderiza a rede simulada por rede_sim.py (Cycles na placa de video).
Uso: python rede_render.py -- batida=meio modo=tira|video [amostras=24]
tira  -> previas/rede-<batida>.webp (6 quadros do impacto, em cima por tras e embaixo pelo lado)
video -> bruto/rede-<batida>.mp4
"""
import os, sys, math, json
import bpy
import numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import gpu, camera, material, tira, luz_area
A = dict(a.split('=', 1) for a in sys.argv[sys.argv.index('--') + 1:])
AQUI = os.path.dirname(os.path.abspath(__file__)); nome = A.get('batida', 'meio'); modo = A.get('modo', 'tira')
Z = np.load(A.get('npz', f'{AQUI}/bruto/rede-{nome}.npz')); Q, B, E = Z['quadros'], Z['bolas'], Z['arestas']
W, H, D, R = 7.32, 2.44, 2.0, 0.11

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; gpu(sc, int(A.get('amostras', 24)))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.012, 0.02, 0.035, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
branco = material('trave', (0.85, 0.87, 0.88), 0.3); fio = material('fio', (0.95, 0.95, 0.95), 0.6)
ferro = material('poste', (0.06, 0.07, 0.08), 0.5); grama = material('grama', (0.035, 0.12, 0.03), 0.95)
def tubo(a, b, r, m):
    a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=(b - a).length, vertices=24, location=(a + b) / 2)
    o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth()
for s in (-1, 1):
    tubo((s * (W / 2 + .06), -.06, 0), (s * (W / 2 + .06), -.06, H + .12), .06, branco)
    tubo((s * (W / 2 + .03), D + .03, 0), (s * (W / 2 + .03), D + .03, H + .1), .035, ferro)
tubo((-W / 2 - .12, -.06, H + .06), (W / 2 + .12, -.06, H + .06), .06, branco)
bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(grama)
bpy.ops.mesh.primitive_uv_sphere_add(radius=R, segments=48, ring_count=24); bola = bpy.context.object; bpy.ops.object.shade_smooth()
bm = material('bola', (0.95, 0.95, 0.95), 0.35); bola.data.materials.append(bm)
# gomos escuros, para ver a bola girar e nao sumir no meio da rede
bm2 = material('gomo', (0.9, 0.25, 0.02), 0.35); bola.data.materials.append(bm2)
ico = [Vector(v) for v in [(0, .526, .851), (0, -.526, .851), (.526, .851, 0), (-.526, .851, 0), (.851, 0, .526), (-.851, 0, .526)]]
for p in bola.data.polygons:
    n = Vector(p.center).normalized()
    if any(abs(n @ i if False else n.dot(i)) > .93 for i in ico): p.material_index = 1
luz_area((-9, -8, 12), (0, 1, 1), 2600, 5); luz_area((9, -4, 12), (0, 1, 1), 2200, 5); luz_area((2, 12, 9), (0, 1, 1), 1700, 5)

rede = [None]
def poe(i):
    if rede[0]: bpy.data.objects.remove(rede[0]); 
    for c in list(bpy.data.curves):
        if c.users == 0: bpy.data.curves.remove(c)
    cu = bpy.data.curves.new('rede', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.0032; cu.bevel_resolution = 1
    p = Q[i]
    for a, b in E:
        s = cu.splines.new('POLY'); s.points.add(1); s.points[0].co = (*p[a], 1); s.points[1].co = (*p[b], 1)
    cu.materials.append(fio); o = bpy.data.objects.new('rede', cu); sc.collection.objects.link(o); rede[0] = o
    bola.location = B[i]; bola.rotation_euler = (-i * .25, 0, 0)

toque = json.load(open(f'{AQUI}/rede-{nome}.json')); t0 = toque['toque_s']
alvo = Vector(B[min(len(B) - 1, round(t0 * 30) + 1)]); lado = -1 if alvo.x < 0 else 1
cams = {'tras': camera((alvo.x * .55 + lado * .9, 7.6, 2.3), (alvo.x * .62, 1.2, 1.15), 34),
        'lado': camera((lado * 7.6, -2.6, 1.9), (alvo.x * .72, 1.3, 1.1), 36)}
if modo == 'tira':
    sc.render.resolution_x, sc.render.resolution_y = 480, 320
    f0 = max(0, round(t0 * 30) - 1); qs = [f0, f0 + 2, f0 + 4, f0 + 8, f0 + 16, f0 + 34]
    ims = []
    for c in cams.values():
        sc.camera = c; lin = []
        for q in qs:
            poe(min(q, len(Q) - 1)); arq = f'{AQUI}/bruto/tmp/rede-{nome}.png'; sc.render.filepath = arq; bpy.ops.render.render(write_still=True); lin.append(arq2 := arq.replace('.png', f'-{len(ims)}-{q}.png')); os.replace(arq, arq2)
        ims.append(lin)
    tira(ims, f'{AQUI}/previas/rede-{nome}.webp')
else:
    sc.render.resolution_x, sc.render.resolution_y = 854, 480; sc.camera = cams[A.get('cam', 'tras')]
    n = min(len(Q), int(float(A.get('seg', 3.2)) * 30)); d = f'{AQUI}/bruto/tmp/video-{nome}'; os.makedirs(d, exist_ok=True)
    for i in range(n): poe(i); sc.render.filepath = f'{d}/{i:04d}.png'; bpy.ops.render.render(write_still=True)
    from comum import video
    video(d, f'{AQUI}/bruto/rede-{nome}.mp4', n)
