"""Salão de premiação: a noite inteira da revelação dos vencedores numa cena só, sem emendas (2026-12-06).

Um salão escuro de mármore com a entrada de cortina (sul), os 6 pedestais pequenos dos destaques, a quadrinha tática do
Time do Mês (oeste), o canto frio da Bola Murcha (leste), o pedestal grande do Melhor Jogador (centro) e o tablado do
Campeão do Mês (fundo). A câmera anda pelo salão na ordem da noite. Cada trecho (`seg=`) começa exatamente no último
quadro do trecho anterior e termina numa pose quase parada (o app espera o toque). A insígnia, o nome e a carta entram
ao vivo por cima (`slots.json` de cada trecho, em % do quadro).

    python salao-premiacao.py -- seg=abertura device=gpu rx=720 ry=1280 samples=64 out=/tmp/salao
    python salao-premiacao.py -- seg=murcha-melhor frames=1,60,120 rx=270 ry=480 samples=12 out=/tmp/salao

Trechos: abertura (cortina -> destaques), destaques-time, destaques-murcha, time-murcha, murcha-melhor,
destaques-melhor (rodada sem Bola Murcha), melhor-campeao. `fog=0` tira a névoa (testes rápidos na CPU).
Quadros saem como `<seg>_<quadro>.png`; a abertura começa no quadro 62 (os de antes só assentam o tecido).
"""
import bpy, bmesh, math, sys, os, time, random, json
from mathutils import Vector, noise
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render_device import setup_device

ARGS = dict(a.split('=') for a in sys.argv[sys.argv.index('--') + 1:]) if '--' in sys.argv else {}
RES_X = int(ARGS.get('rx', 270)); RES_Y = int(ARGS.get('ry', 480)); SAMPLES = int(ARGS.get('samples', 12))
OUT = ARGS.get('out', '/tmp/salao'); SEG = ARGS.get('seg', 'abertura'); FOG = ARGS.get('fog', '1') == '1'
random.seed(31)

ORDER = ['cortina', 'destaques', 'time', 'murcha', 'melhor', 'campeao']
SEGS = {
    'abertura': ('cortina', 'destaques'),
    'destaques-time': ('destaques', 'time'),
    'destaques-murcha': ('destaques', 'murcha'),
    'time-murcha': ('time', 'murcha'),
    'murcha-melhor': ('murcha', 'melhor'),
    'destaques-melhor': ('destaques', 'melhor'),
    'melhor-campeao': ('melhor', 'campeao'),
}
A, B = SEGS[SEG]
# duração do deslocamento (quadros) e da revelação de cada parada
TRAVEL = {('cortina', 'destaques'): 84, ('destaques', 'time'): 66, ('destaques', 'murcha'): 72, ('time', 'murcha'): 90,
          ('murcha', 'melhor'): 72, ('destaques', 'melhor'): 78, ('melhor', 'campeao'): 84}[(A, B)]
REVEAL = {'destaques': 78, 'time': 104, 'murcha': 96, 'melhor': 150, 'campeao': 150}[B]
LEAD = 8  # a revelação começa um pouco antes de a câmera chegar (vira um gesto só)
if A == 'cortina':
    T_START = 82; FIRST = 62          # o tecido assenta de 1 a 61 e abre de 70 a 112
else:
    T_START = 1; FIRST = 1
T_ARRIVE = T_START + TRAVEL
R0 = T_ARRIVE - LEAD                  # início da revelação de B
LAST = R0 + REVEAL
_fr = ARGS.get('frames', '').replace('start', str(FIRST)).replace('arrive', str(T_ARRIVE)).replace('end', str(LAST))
FRAMES = (list(range(int(_fr.split('-')[0]), int(_fr.split('-')[1]) + 1)) if '-' in _fr else
          ([int(x) for x in _fr.split(',')] if _fr else list(range(FIRST, LAST + 1))))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene; scene.frame_start = 1; scene.frame_end = LAST; scene.render.fps = 30


def mat(n):
    m = bpy.data.materials.new(n); m.use_nodes = True; return m


def emis(n, col, k):
    m = mat(n); nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = col
    e.inputs['Strength'].default_value = k; o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m, e


def link(o):
    scene.collection.objects.link(o); return o


def smooth(t):
    t = min(1.0, max(0.0, t)); return t * t * t * (t * (t * 6 - 15) + 10)


# ---------- estado das luzes de cada parada ----------
# Cada parada registra (dono, caminho, final, brasa). Parada B revela (chaves próprias); A começa no final e baixa para
# brasa enquanto a câmera sai; as anteriores ficam em brasa; as seguintes, apagadas.
STOP_PROPS = {s: [] for s in ORDER}


def key(owner, path, frame, value):
    setattr(owner, path, value); owner.keyframe_insert(path, frame=frame)


def reg(stop, owner, path, final, ember):
    STOP_PROPS[stop].append((owner, path, final, ember))


def apply_states(reveals):
    for s in ORDER:
        for owner, path, final, ember in STOP_PROPS[s]:
            if s == B:
                reveals[s](owner, path, final)
            elif s == A:
                key(owner, path, T_START, final); key(owner, path, T_START + int(TRAVEL * 0.6), ember)
            elif ORDER.index(s) < ORDER.index(B):
                key(owner, path, 1, ember)
            else:
                key(owner, path, 1, 0.0)


# ---------- materiais da casa (os mesmos de todos os vídeos) ----------
fm = mat('Piso'); nt = fm.node_tree; f = nt.nodes['Principled BSDF']; f.inputs['Base Color'].default_value = (0.012, 0.013, 0.018, 1)
tc = nt.nodes.new('ShaderNodeTexCoord'); n1 = nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 3.0; n1.inputs['Detail'].default_value = 8
rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = 0.4; rp.color_ramp.elements[0].color = (0.07, 0.07, 0.07, 1)
rp.color_ramp.elements[1].position = 0.8; rp.color_ramp.elements[1].color = (0.4, 0.4, 0.4, 1)
nt.links.new(tc.outputs['Object'], n1.inputs['Vector']); nt.links.new(n1.outputs['Fac'], rp.inputs['Fac']); nt.links.new(rp.outputs[0], f.inputs['Roughness'])
bpy.ops.mesh.primitive_plane_add(size=90, location=(0, 0, 0)); floor = bpy.context.active_object; floor.data.materials.append(fm)

mm = mat('Marmore'); mb = mm.node_tree.nodes['Principled BSDF']; mb.inputs['Base Color'].default_value = (0.018, 0.018, 0.024, 1); mb.inputs['Roughness'].default_value = 0.14
gm = mat('Ouro'); g = gm.node_tree.nodes['Principled BSDF']; g.inputs['Base Color'].default_value = (0.95, 0.66, 0.2, 1); g.inputs['Metallic'].default_value = 1.0; g.inputs['Roughness'].default_value = 0.2
wm = mat('Parede'); wb = wm.node_tree.nodes['Principled BSDF']; wb.inputs['Base Color'].default_value = (0.010, 0.010, 0.014, 1); wb.inputs['Roughness'].default_value = 0.35
WARM = (1.0, 0.8, 0.45, 1); COLD = (0.72, 0.84, 1.0)


def box(loc, size, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.active_object; o.scale = size; o.data.materials.append(m); return o


def pedestal(stop, x, y, r, name, z0=0.0, ring_final=18.0, ring_ember=5.0):
    """Mármore + aro dourado + anel de luz (o mesmo desenho, em qualquer tamanho). Devolve a altura do topo."""
    h = 0.12 * r / 0.72
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=(x, y, z0 + h / 2), vertices=96); bpy.context.active_object.data.materials.append(mm)
    bpy.ops.mesh.primitive_cylinder_add(radius=r * 1.2, depth=h * 0.45, location=(x, y, z0 + h * 0.225), vertices=96); bpy.context.active_object.data.materials.append(mm)
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.026 * r / 0.72 + 0.006, location=(x, y, z0 + h), major_segments=128, minor_segments=16)
    bpy.context.active_object.data.materials.append(gm)
    bpy.ops.mesh.primitive_torus_add(major_radius=r * 0.77, minor_radius=0.011 * r / 0.72 + 0.003, location=(x, y, z0 + h + 0.005), major_segments=128, minor_segments=8)
    rm, re = emis('Anel' + name, WARM, 0.0); bpy.context.active_object.data.materials.append(rm)
    reg(stop, re.inputs['Strength'], 'default_value', ring_final, ring_ember)
    return z0 + h


def beam(stop, x, y, h, cone, final, ember, col=(1.0, 0.9, 0.74), name='Feixe'):
    """O feixe que desce sobre o pedestal (aparece na névoa)."""
    d = bpy.data.lights.new(name, 'SPOT'); d.spot_size = math.radians(cone); d.spot_blend = 0.6; d.color = col; d.shadow_soft_size = 0.3; d.energy = 0
    o = link(bpy.data.objects.new(name, d)); o.location = (x, y, h)
    reg(stop, d, 'energy', final, ember); return d


# ---------- arquitetura do salão ----------
WALL_Y = -15.6  # parede da entrada (a cortina fica no vão)
box((-8.9, WALL_Y, 5.0), (10.2, 0.4, 10.0), wm); box((8.9, WALL_Y, 5.0), (10.2, 0.4, 10.0), wm); box((0, WALL_Y, 7.7), (7.6, 0.4, 4.6), wm)
box((0, 21.0, 5.0), (30, 0.4, 10), wm); box((-15.0, 3.0, 5.0), (0.4, 37, 10), wm); box((15.0, 3.0, 5.0), (0.4, 37, 10), wm)
strips = []
for side in (-1, 1):
    for k, yy in enumerate(range(-12, 20, 5)):
        box((side * 12.6, yy, 4.5), (0.8, 0.8, 9.0), mm)
        sm_, se_ = emis('Friso%d%d' % (side, k), WARM, 0.6)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(side * 12.18, yy, 4.5)); s_ = bpy.context.active_object; s_.scale = (0.03, 0.08, 8.4); s_.data.materials.append(sm_)
        strips.append((yy, se_))

# luz de base do salão (fixa em todos os trechos: é o que deixa tudo homogêneo)
base_lights = []
for (x, y) in ((0, -8), (-8, 0), (8, 0), (0, 6), (0, 15)):
    d = bpy.data.lights.new('Base', 'AREA'); d.size = 7; d.color = (0.85, 0.88, 1.0); d.energy = 260
    o = link(bpy.data.objects.new('Base', d)); o.location = (x, y, 9.5); o.visible_camera = False; o.visible_glossy = False; base_lights.append(d)

# ---------- 1. entrada: cortina (tecido de cortina.py) ----------
if A == 'cortina':
    N, M = 72, 90; FAB_W, FAB_H = 6.2, 5.4; TOP_Y = 2.9; CLOSED_SPAN, OPEN_A, OPEN_B = 3.45, 1.55, 2.35
    CZ = 2.45  # sobe o pano para o pé tocar o piso do salão

    def make_panel(name, side):
        bm = bmesh.new(); verts = []
        for j in range(M):
            verts.append([bm.verts.new((side * FAB_W * i / (N - 1), 0.0, TOP_Y - FAB_H * j / (M - 1))) for i in range(N)])
        for j in range(M - 1):
            for i in range(N - 1):
                if side > 0: bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
                else: bm.faces.new((verts[j][i], verts[j + 1][i], verts[j + 1][i + 1], verts[j][i + 1]))
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new(name, me); ob.location = (0, WALL_Y - 0.3, CZ)
        vg = ob.vertex_groups.new(name='pin'); vg.add(list(range(N)), 1.0, 'REPLACE')
        ob.shape_key_add(name='Basis'); closed = ob.shape_key_add(name='Closed'); closed.vertex_group = 'pin'
        opened = ob.shape_key_add(name='Open'); opened.vertex_group = 'pin'
        for i in range(N):
            t = i / (N - 1); opened.data[i].co.x = side * (OPEN_A + (OPEN_B - OPEN_A) * t); closed.data[i].co.x = side * (0.02 + (CLOSED_SPAN - 0.02) * t)
        return ob

    coll = bpy.data.collections.new('Panos'); scene.collection.children.link(coll)
    panels = [make_panel('PanoE', -1), make_panel('PanoD', 1)]
    for ob in panels:
        coll.objects.link(ob)
        kb = ob.data.shape_keys.key_blocks
        for k_, fr_, v in (('Closed', 1, 0.0), ('Closed', 40, 1.0), ('Closed', 70, 1.0), ('Open', 1, 0.0), ('Open', 70, 0.0), ('Open', 112, 1.0), ('Closed', 112, 0.0)):
            kb[k_].value = v; kb[k_].keyframe_insert('value', frame=fr_)
        cl = ob.modifiers.new('Cloth', 'CLOTH'); s = cl.settings; c = cl.collision_settings
        s.quality = 7; s.mass = 0.45; s.tension_stiffness = 22; s.compression_stiffness = 22; s.shear_stiffness = 12; s.bending_stiffness = 0.9
        s.tension_damping = 6; s.compression_damping = 6; s.shear_damping = 4; s.bending_damping = 0.6; s.air_damping = 1.6
        s.vertex_group_mass = 'pin'; s.pin_stiffness = 1.0; s.rest_shape_key = kb['Basis']
        c.use_collision = True; c.collection = coll; c.distance_min = 0.02; c.use_self_collision = True; c.self_distance_min = 0.012; c.self_friction = 5; c.collision_quality = 3
        cl.point_cache.frame_start = 1; cl.point_cache.frame_end = 130
        ob.modifiers.new('Sub', 'SUBSURF').levels = 1; ob.modifiers['Sub'].render_levels = 2
        for p in ob.data.polygons: p.use_smooth = True
    vel = mat('Veludo'); vb_ = vel.node_tree.nodes['Principled BSDF']
    vb_.inputs['Base Color'].default_value = (0.16, 0.004, 0.02, 1); vb_.inputs['Roughness'].default_value = 0.85
    vb_.inputs['Sheen Weight'].default_value = 1.0; vb_.inputs['Sheen Roughness'].default_value = 0.35; vb_.inputs['Sheen Tint'].default_value = (0.95, 0.18, 0.3, 1)
    for ob in panels: ob.data.materials.append(vel)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=7.2, location=(0, WALL_Y - 0.32, TOP_Y + CZ + 0.02), rotation=(0, math.pi / 2, 0)); bpy.context.active_object.data.materials.append(gm)
    for x in (-3.65, 3.65):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, location=(x, WALL_Y - 0.32, TOP_Y + CZ + 0.02)); bpy.context.active_object.data.materials.append(gm)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.016, depth=7.4, location=(0, WALL_Y - 0.46, TOP_Y + CZ - 0.56), rotation=(0, math.pi / 2, 0)); bpy.context.active_object.data.materials.append(gm)
    bpy.ops.object.effector_add(type='WIND', location=(0, WALL_Y - 4.3, 2.9), rotation=(math.radians(-90), 0, 0)); wind = bpy.context.active_object
    wind.field.noise = 1.0
    for fr_, st in ((1, 0.0), (45, 1.6), (70, 1.6), (112, 0.5), (150, 0.0)): key(wind.field, 'strength', fr_, st)
    # luz de quem está fora, olhando o pano (as mesmas da cortina antiga)
    for n_, loc, rot, e, sz, col in (('Chave', (2.2, WALL_Y - 7.3, 5.5 + CZ - 2.4), (math.radians(62), 0, math.radians(18)), 900, 4.5, (1.0, 0.82, 0.62)),
                                     ('Preenche', (-3.5, WALL_Y - 6.3, 1.0 + CZ - 2.4 + 2.4), (math.radians(80), 0, math.radians(-25)), 110, 5.0, (0.55, 0.65, 1.0))):
        d = bpy.data.lights.new(n_, 'AREA'); d.energy = e; d.size = sz; d.color = col; o = link(bpy.data.objects.new(n_, d)); o.location = loc; o.rotation_euler = rot
    # o salão "acende" quando o pano abre
    for d in base_lights:
        for fr_, k in ((1, 0.06), (70, 0.1), (112, 1.0)): key(d, 'energy', fr_, 260 * k)

# ---------- 2. destaques: 6 pedestais pequenos, 2 fileiras de 3 ----------
DEST = [(x, y) for y in (-6.0, -8.4) for x in (-1.75, 0.0, 1.75)]
dest_top = [pedestal('destaques', x, y, 0.72, 'D%d' % k) for k, (x, y) in enumerate(DEST)]
for k, (x, y) in enumerate(DEST):
    beam('destaques', x, y, 7.0, 20, 1100, 140, name='FeixeD%d' % k)

# ---------- 3. Time do Mês: quadrinha tática (goleiro atrás, 1-2-1) ----------
TC = Vector((-9.0, -0.2, 0))
court = mat('Quadrinha'); cb = court.node_tree.nodes['Principled BSDF']; cb.inputs['Base Color'].default_value = (0.012, 0.03, 0.022, 1); cb.inputs['Roughness'].default_value = 0.3
bpy.ops.mesh.primitive_plane_add(size=1, location=(TC.x, TC.y, 0.004)); cp = bpy.context.active_object; cp.scale = (3.8, 5.6, 1); cp.data.materials.append(court)
lm, le = emis('LinhasTime', (0.85, 0.95, 0.9, 1), 0.0); reg('time', le.inputs['Strength'], 'default_value', 1.6, 0.4)
for (cx, cy, sx, sy) in ((0, 2.8, 3.8, 0.025), (0, -2.8, 3.8, 0.025), (1.9, 0, 0.025, 5.6), (-1.9, 0, 0.025, 5.6), (0, 0, 3.8, 0.02)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(TC.x + cx, TC.y + cy, 0.008)); o = bpy.context.active_object; o.scale = (sx, sy, 1); o.data.materials.append(lm)
bpy.ops.mesh.primitive_torus_add(major_radius=0.6, minor_radius=0.01, location=(TC.x, TC.y, 0.008), major_segments=96, minor_segments=6); bpy.context.active_object.scale = (1, 1, 0.1); bpy.context.active_object.data.materials.append(lm)
TIME = [(TC.x, TC.y + 2.0), (TC.x, TC.y + 0.55), (TC.x - 1.25, TC.y - 0.75), (TC.x + 1.25, TC.y - 0.75), (TC.x, TC.y - 2.0)]  # goleiro, fixo, alas, pivô
time_top = [pedestal('time', x, y, 0.5, 'T%d' % k) for k, (x, y) in enumerate(TIME)]
for k, (x, y) in enumerate(TIME):
    beam('time', x, y, 6.5, 18, 900, 110, name='FeixeT%d' % k)

# ---------- 4. Bola Murcha: canto frio (bola de bola-murcha.py) ----------
BC = Vector((9.0, -1.0, 0)); R = 0.105
sp_ = bpy.data.lights.new('Lampada', 'SPOT'); sp_.spot_size = math.radians(42); sp_.spot_blend = 0.9; sp_.color = COLD; sp_.shadow_soft_size = 0.25; sp_.energy = 0
spo = link(bpy.data.objects.new('Lampada', sp_)); spo.location = (BC.x + 0.05, BC.y + 0.25, 2.6)
spo.rotation_euler = (Vector((BC.x + 0.05, BC.y, 0)) - spo.location).to_track_quat('-Z', 'Y').to_euler()
reg('murcha', sp_, 'energy', 120, 40)
ball = None
if 'murcha' in (A, B):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=R, location=(0, 0, 0)); ball = bpy.context.active_object; ball.name = 'Bola'; me = ball.data
    PHI = (1 + 5 ** 0.5) / 2
    ico = [Vector(v).normalized() for v in ((0, 1, PHI), (0, -1, PHI), (0, 1, -PHI), (0, -1, -PHI), (1, PHI, 0), (-1, PHI, 0), (1, -PHI, 0), (-1, -PHI, 0), (PHI, 0, 1), (-PHI, 0, 1), (PHI, 0, -1), (-PHI, 0, -1))]
    neigh = [[w for w in ico if 0.3 < c.dot(w) < 0.99] for c in ico]
    PENT_IN = math.radians(16.1)

    def in_pentagon(d):
        c = max(range(12), key=lambda i: d.dot(ico[i])); v = ico[c]
        theta = math.acos(max(-1.0, min(1.0, d.dot(v))))
        if theta > math.radians(21): return False
        p = d - v * d.dot(v)
        if p.length < 1e-6: return True
        p.normalize(); beta = min(math.acos(max(-1.0, min(1.0, p.dot((w - v * w.dot(v)).normalized())))) for w in neigh[c])
        return theta < PENT_IN / math.cos(math.radians(36) - beta)

    DENT = Vector((0.35, -0.75, 0.55)).normalized(); DENT2 = Vector((-0.8, 0.2, -0.3)).normalized()
    for v in me.vertices:
        n = v.co.normalized(); k = 1.0; t = n.dot(DENT)
        if t > 0.45: k -= 0.42 * ((t - 0.45) / 0.55) ** 1.3
        t2 = n.dot(DENT2)
        if t2 > 0.6: k -= 0.16 * ((t2 - 0.6) / 0.4) ** 1.3
        k += 0.022 * noise.noise(n * 4.5) + 0.010 * noise.noise(n * 11.0); v.co = n * R * k
    bm = bmesh.new(); bm.from_mesh(me); colL = bm.loops.layers.color.new('Gomos')
    for face in bm.faces:
        dark = in_pentagon(face.calc_center_median().normalized())
        for lp in face.loops: lp[colL] = (1, 1, 1, 1) if dark else (0, 0, 0, 1)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    bmm = mat('Couro'); nt = bmm.node_tree; b_ = nt.nodes['Principled BSDF']; at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Gomos'
    tcb = nt.nodes.new('ShaderNodeTexCoord'); dn = nt.nodes.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value = 28.0; dn.inputs['Detail'].default_value = 8
    nt.links.new(tcb.outputs['Object'], dn.inputs['Vector'])
    dirt = nt.nodes.new('ShaderNodeValToRGB'); dirt.color_ramp.elements[0].position = 0.4; dirt.color_ramp.elements[0].color = (0.30, 0.27, 0.22, 1)
    dirt.color_ramp.elements[1].position = 0.7; dirt.color_ramp.elements[1].color = (0.52, 0.50, 0.45, 1); nt.links.new(dn.outputs['Fac'], dirt.inputs['Fac'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (0.035, 0.035, 0.038, 1)
    nt.links.new(at.outputs['Color'], mx.inputs['Factor']); nt.links.new(dirt.outputs[0], mx.inputs[6]); nt.links.new(mx.outputs[2], b_.inputs['Base Color'])
    b_.inputs['Roughness'].default_value = 0.62; me.materials.append(bmm)
    pos = link(bpy.data.objects.new('Pos', None)); sq = link(bpy.data.objects.new('Amasso', None)); sq.parent = pos
    ball.parent = sq; ball.location = (0, 0, R * 0.93)
    BOFF = (R0 - 6) if B == 'murcha' else -400  # depois da parada, a bola fica murcha no chão
    for fr_, x, z, s in ((1, 0.62, 0.26, 1.00), (11, 0.40, 0.00, 0.76), (13, 0.375, 0.00, 0.88), (21, 0.27, 0.06, 0.97), (28, 0.19, 0.00, 0.80), (30, 0.175, 0.00, 0.90),
                         (35, 0.135, 0.013, 0.95), (40, 0.10, 0.00, 0.85), (43, 0.085, 0.00, 0.90)):
        pos.location = (BC.x + x, BC.y, z); pos.keyframe_insert('location', frame=fr_ + BOFF)
        sq.scale = (1 + (1 - s) * 0.55, 1 + (1 - s) * 0.55, s); sq.keyframe_insert('scale', frame=fr_ + BOFF)
    for fr_, x in ((52, 0.045), (62, 0.018), (72, 0.005), (80, 0.0)):
        pos.location = (BC.x + x, BC.y, 0); pos.keyframe_insert('location', frame=fr_ + BOFF)
    for fr_, s in ((52, 0.88), (60, 0.81), (66, 0.75), (71, 0.78), (77, 0.735), (83, 0.745), (90, 0.74)):
        sq.scale = (1 + (1 - s) * 0.55, 1 + (1 - s) * 0.55, s); sq.keyframe_insert('scale', frame=fr_ + BOFF)
    xs = {}
    for fr_ in range(1, 91):
        scene.frame_set(fr_ + BOFF); xs[fr_] = pos.matrix_world.translation.x
    for fr_ in range(1, 91, 2):
        slide = min(1.0, max(0.0, (fr_ - 50) / 30.0))
        ball.rotation_euler = (0.25 * math.sin(fr_ * 0.21) * (1 - slide), -((xs[1] - xs[fr_]) / R) * (1 - 0.25 * slide), 0.0); ball.keyframe_insert('rotation_euler', frame=fr_ + BOFF)
    want = Vector((0.15, -0.8, 0.58)).normalized(); scene.frame_set(90 + BOFF); r_end = ball.rotation_euler.to_matrix()
    me.transform(DENT.rotation_difference((r_end.inverted() @ want).normalized()).to_matrix().to_4x4()); me.update()
    if B == 'murcha':  # a bola só aparece quando entra quicando
        key(ball, 'hide_render', 1, True); key(ball, 'hide_render', 1 + BOFF, False)
    so_ball = bpy.data.collections.new('SoBola'); so_ball.objects.link(ball)
    for n_, loc, e, sz, col in (('PreenchB', (BC.x - 1.6, BC.y - 1.4, 0.9), 6.0, 2.5, (0.55, 0.62, 0.8)), ('ContraB', (BC.x + 0.6, BC.y + 1.8, 0.6), 9.0, 1.5, (0.6, 0.75, 1.0))):
        d = bpy.data.lights.new(n_, 'AREA'); d.size = sz; d.color = col; d.energy = 0; o = link(bpy.data.objects.new(n_, d)); o.location = loc
        o.rotation_euler = (Vector((BC.x, BC.y, 0.1)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.light_linking.receiver_collection = so_ball
        reg('murcha', d, 'energy', e, e * 0.5)

# ---------- 5. Melhor Jogador: o pedestal grande do centro ----------
MC = Vector((0, 6.0, 0))
melhor_top = pedestal('melhor', MC.x, MC.y, 1.45, 'M', ring_final=10.0, ring_ember=4.0)
bpy.ops.mesh.primitive_cylinder_add(radius=1.75, depth=0.07, location=(MC.x, MC.y, 0.035), vertices=96); bpy.context.active_object.data.materials.append(mm)
hol = beam('melhor', MC.x, MC.y, 8.5, 30, 3900, 700, name='Holofote')
for n_, dx, col in (('ContraE', -5, (0.5, 0.65, 1.0)), ('ContraD', 5, (1.0, 0.72, 0.4))):
    d = bpy.data.lights.new(n_, 'AREA'); d.size = 4; d.color = col; d.energy = 0; o = link(bpy.data.objects.new(n_, d)); o.location = (MC.x + dx, MC.y + 5, 2.2)
    o.rotation_euler = (math.radians(90), 0, math.radians(-135 if dx < 0 else 135)); reg('melhor', d, 'energy', 1200, 180)

# ---------- 6. Campeão do Mês: tablado no fundo ----------
CC = Vector((0, 15.0, 0))
bpy.ops.mesh.primitive_cylinder_add(radius=2.6, depth=0.5, location=(CC.x, CC.y, 0.25), vertices=128); bpy.context.active_object.data.materials.append(mm)
bpy.ops.mesh.primitive_torus_add(major_radius=2.6, minor_radius=0.04, location=(CC.x, CC.y, 0.5), major_segments=160, minor_segments=16); bpy.context.active_object.data.materials.append(gm)
camp_top = pedestal('campeao', CC.x, CC.y, 1.6, 'C', z0=0.5, ring_final=14.0, ring_ember=4.0)
beam('campeao', CC.x, CC.y, 9.0, 32, 4200, 600, col=(1.0, 0.82, 0.5), name='HolofoteC')
gold_wash = []
for dx in (-7, 7):
    d = bpy.data.lights.new('Dourado', 'AREA'); d.size = 6; d.color = (1.0, 0.72, 0.35); d.energy = 0; o = link(bpy.data.objects.new('Dourado', d))
    o.location = (dx, CC.y - 3, 6); o.rotation_euler = (Vector((0, CC.y - 2, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler(); o.visible_glossy = False
    reg('campeao', d, 'energy', 1600, 0); gold_wash.append(d)

# ---------- névoa e poeira (as mesmas em todo o salão) ----------
if FOG:
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 3, 5)); vb = bpy.context.active_object; vb.scale = (30, 37, 10); vb.display_type = 'WIRE'
    vm = mat('Neblina'); nt = vm.node_tree; nt.nodes.clear(); vs = nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Anisotropy'].default_value = 0.6
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.25; nz.inputs['Detail'].default_value = 3; tcv = nt.nodes.new('ShaderNodeTexCoord')
    mt = nt.nodes.new('ShaderNodeMath'); mt.operation = 'MULTIPLY'; mt.inputs[1].default_value = 0.022
    nt.links.new(tcv.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], mt.inputs[0]); nt.links.new(mt.outputs[0], vs.inputs['Density'])
    ov = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(vs.outputs[0], ov.inputs['Volume']); vb.data.materials.append(vm)
dm, de = emis('Poeira', (1.0, 0.92, 0.78, 1), 1.4)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.007, segments=8, ring_count=6, location=(0, 0, -20)); proto = bpy.context.active_object; proto.data.materials.append(dm)
for _ in range(420):
    o = proto.copy(); o.data = proto.data; base = Vector((random.uniform(-12, 12), random.uniform(-14, 19), random.uniform(0.3, 6.5))); s_ = random.uniform(0.4, 1.2); o.scale = (s_, s_, s_); link(o)
    drift = Vector((random.uniform(-0.4, 0.4), random.uniform(-0.4, 0.4), random.uniform(0.2, 0.9)))
    # meia onda: a poeira sai e volta ao mesmo lugar dentro do trecho, então o primeiro e o último quadro casam com os vizinhos
    for fr_ in range(FIRST, LAST + 1, 12):
        o.location = base + drift * math.sin(math.pi * (fr_ - FIRST) / (LAST - FIRST)); o.keyframe_insert('location', frame=fr_)
    o.location = base; o.keyframe_insert('location', frame=LAST)
bpy.data.objects.remove(proto)


# ---------- faíscas (só as da parada que está sendo revelada) ----------
def sparks(xx, yy, z, t0, n, spread=(0.4, 1.2), up=(1.4, 3.0), size=0.026, col=(1.0, 0.7, 0.25, 1), life=34):
    sm, _ = emis('Faisca', col, 220.0)
    bpy.ops.mesh.primitive_ico_sphere_add(radius=size, subdivisions=1, location=(0, 0, -20)); sp = bpy.context.active_object; sp.data.materials.append(sm)
    for _ in range(n):
        o = sp.copy(); o.data = sp.data; link(o); ang = random.uniform(0, 6.283); v_ = random.uniform(*spread); vz = random.uniform(*up); s_ = random.uniform(0.5, 1.4)
        o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=t0 - 1); o.scale = (s_, s_, s_); o.keyframe_insert('scale', frame=t0)
        for dt in (0, 8, 16, 28):
            t = dt / 30.0; o.location = (xx + math.cos(ang) * v_ * t, yy + math.sin(ang) * v_ * t, z + vz * t - 2.4 * t * t); o.keyframe_insert('location', frame=t0 + dt)
        o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=t0 + life)
    bpy.data.objects.remove(sp)


# ---------- revelações (chaves de cada parada quando ela é a B) ----------
def ring_reveal(t0):
    def f(owner, path, final):
        for fr_, v in ((1, 0.0), (t0, 0.0), (t0 + 5, final * 5), (t0 + 16, final * 1.45), (t0 + 40, final)): key(owner, path, fr_, v)
    return f


def beam_reveal(t0):
    def f(owner, path, final):
        for fr_, v in ((1, 0.0), (t0 - 1, 0.0), (t0 + 3, final * 1.45), (t0 + 14, final)): key(owner, path, fr_, v)
    return f


def fade_in(t0, t1):
    def f(owner, path, final):
        key(owner, path, 1, 0.0); key(owner, path, t0, 0.0); key(owner, path, t1, final)
    return f


def stagger_reveal(props, starts, each):
    for (owner, path, final, _), t0 in zip(props, starts):
        each(t0)(owner, path, final)


reveals = {}
props_b = STOP_PROPS[B]
CUES = []  # quadros em que cada insígnia/carta da parada deve aparecer (vão para o slots.json em segundos)
if B == 'destaques':
    starts = [R0 + 6 + k * 7 for k in range(6)]
    rings = props_b[:6]; beams = props_b[6:]
    reveals['destaques'] = lambda *a: None
    stagger_reveal(rings, starts, ring_reveal); stagger_reveal(beams, starts, beam_reveal)
    for k, (x, y) in enumerate(DEST): sparks(x, y, 0.2, starts[k] + 4, 9)
    CUES = [t + 3 for t in starts]
    STOP_PROPS[B] = []
elif B == 'time':
    rings = props_b[1:6]; beams = props_b[6:]; lines = props_b[0]
    starts = [R0 + 6 + k * 9 for k in range(5)]
    stagger_reveal(rings, starts, ring_reveal); stagger_reveal(beams, starts, beam_reveal); fade_in(R0, R0 + 20)(*lines[:3])
    t_all = starts[-1] + 26  # no fim, os cinco juntos
    for owner, path, final, _ in rings:
        key(owner, path, t_all, final); key(owner, path, t_all + 5, final * 4); key(owner, path, t_all + 24, final)
    for k, (x, y) in enumerate(TIME): sparks(x, y, 0.16, starts[k] + 4, 7)
    for (x, y) in TIME: sparks(x, y, 0.16, t_all + 3, 5, life=30)
    CUES = [t + 3 for t in starts] + [t_all]
    STOP_PROPS[B] = []
elif B == 'murcha':
    lamp = props_b[0]
    for fr_, v in ((1, 0.0), (R0 - 4, 0.0), (R0 + 2, 150.0), (R0 + 20, 150.0), (R0 + 21, 95.0), (R0 + 22, 150.0), (R0 + 60, 145.0), (R0 + 74, 145.0),
                   (R0 + 75, 70.0), (R0 + 76, 130.0), (R0 + 77, 85.0), (R0 + 80, 120.0)):
        key(lamp[0], lamp[1], fr_, v)
    for owner, path, final, _ in props_b[1:]: fade_in(R0 - 4, R0 + 6)(owner, path, final)
    CUES = [R0 - 6 + 80]  # a bola para
    STOP_PROPS[B] = []
elif B == 'melhor':
    r = R0 - 1  # quadro f do spot2.py = r + f
    ring, beam_, c1, c2 = props_b
    for fr_, v in ((1, 0.0), (r + 26, 0.0), (r + 44, 22.0), (r + 62, 70.0), (r + 74, 14.0), (r + 90, 10.0)): key(ring[0], ring[1], fr_, v)
    for fr_, v in ((1, 0.0), (r + 11, 0.0), (r + 12, 900.0), (r + 14, 0.0), (r + 16, 1500.0), (r + 18, 200.0), (r + 22, 3600.0), (r + 60, 4200.0), (r + 64, 20000.0),
                   (r + 72, 5200.0), (r + 90, 4600.0), (r + 150, 3900.0)): key(beam_[0], beam_[1], fr_, v)
    for c in (c1, c2):
        for fr_, v in ((1, 0.0), (r + 30, 0.0), (r + 62, 2200.0), (r + 90, 1500.0), (r + 150, 1200.0)): key(c[0], c[1], fr_, v)
    CUES = [r + 62]
    sparks(MC.x, MC.y, 1.3, r + 62, 110, spread=(1.0, 3.2), up=(1.6, 4.2), size=0.03, life=60)
    STOP_PROPS[B] = []
elif B == 'campeao':
    r = R0 - 1
    ring, beam_ = props_b[0], props_b[1]
    for fr_, v in ((1, 0.0), (r + 20, 0.0), (r + 40, 24.0), (r + 56, 70.0), (r + 70, 18.0), (r + 150, 14.0)): key(ring[0], ring[1], fr_, v)
    for fr_, v in ((1, 0.0), (r + 8, 0.0), (r + 10, 1100.0), (r + 12, 0.0), (r + 15, 1800.0), (r + 20, 4000.0), (r + 54, 4600.0), (r + 58, 22000.0), (r + 68, 5400.0), (r + 150, 4200.0)):
        key(beam_[0], beam_[1], fr_, v)
    for owner, path, final, _ in props_b[2:]: fade_in(r + 56, r + 100)(owner, path, final)
    # o salão inteiro doura: os frisos acendem do fundo para a frente
    for yy, se_ in strips:
        t0 = r + 58 + int((19 - yy) * 1.6)
        key(se_.inputs['Strength'], 'default_value', 1, 0.6); key(se_.inputs['Strength'], 'default_value', t0, 0.6)
        key(se_.inputs['Strength'], 'default_value', t0 + 6, 60.0); key(se_.inputs['Strength'], 'default_value', t0 + 30, 22.0)
    for d in base_lights:
        key(d, 'color', 1, (0.85, 0.88, 1.0)); key(d, 'color', r + 58, (0.85, 0.88, 1.0)); key(d, 'color', r + 110, (1.0, 0.82, 0.55))
    CUES = [r + 58]
    sparks(CC.x, CC.y, camp_top + 0.6, r + 58, 160, spread=(1.2, 3.6), up=(2.0, 4.6), size=0.032, life=70)
    sparks(CC.x, CC.y, camp_top + 0.6, r + 80, 60, spread=(0.4, 1.6), up=(0.6, 1.6), size=0.022, life=60)
    STOP_PROPS[B] = []
apply_states({})

# ---------- câmera: uma linha só pelo salão ----------
POSE = {  # (chegada, fim da parada): (posição, alvo, lente)
    'cortina': None,
    'destaques': (((0, -13.7, 6.7), (0, -7.3, 0.2), 26), ((0, -13.1, 6.3), (0, -7.2, 0.2), 26)),
    'time': (((-9.0, -4.0, 8.6), (-9.0, -0.6, 0.0), 24), ((-9.0, -3.6, 8.3), (-9.0, -0.5, 0.0), 24)),  # mais de cima: dá espaço para insígnia e nome
    'murcha': (((9.0, -2.78, 0.96), (9.0, -1.0, 0.08), 50), ((9.0, -2.64, 0.88), (9.0, -1.0, 0.06), 50)),
    'melhor': (((0, -2.4, 1.12), (0, 6.0, 1.55), 42), ((0, -1.2, 1.42), (0, 6.0, 1.55), 42)),
    'campeao': (((0, 8.0, 1.85), (0, 15.0, 2.25), 40), ((0, 8.8, 2.05), (0, 15.0, 2.25), 40)),
}
VIA = {  # pontos de passagem da posição da câmera em cada deslocamento
    ('cortina', 'destaques'): [(0, -16.6, 2.6)],
    ('destaques', 'time'): [(-4.6, -10.0, 8.2)],
    ('destaques', 'murcha'): [(5.0, -8.0, 3.2)],
    ('time', 'murcha'): [(-3.0, -5.6, 5.2), (4.6, -4.8, 2.0)],
    ('murcha', 'melhor'): [(5.0, -4.4, 1.35)],
    ('destaques', 'melhor'): [(0, -8.0, 3.6)],
    ('melhor', 'campeao'): [(0, 2.4, 3.7), (0, 5.8, 4.3)],
}
start = ((0, -27.0, 1.9), (0, WALL_Y, 2.3), 32) if A == 'cortina' else POSE[A][1]
arrive, final = POSE[B]
pts = [Vector(start[0])] + [Vector(p) for p in VIA[(A, B)]] + [Vector(arrive[0])]


def catmull(points, t):
    n = len(points) - 1; seg = min(int(t * n), n - 1); u = t * n - seg
    p0 = points[max(seg - 1, 0)]; p1 = points[seg]; p2 = points[seg + 1]; p3 = points[min(seg + 2, n)]
    return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u)


cam = bpy.data.cameras.new('Cam'); cam.dof.use_dof = True; cam.dof.aperture_fstop = 2.8; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36
co = link(bpy.data.objects.new('Cam', cam)); scene.camera = co


def cam_state(fr_):
    if fr_ <= T_ARRIVE:
        if A == 'cortina' and fr_ < T_START:  # chega devagar no pano enquanto ele abre
            return Vector(start[0]), Vector(start[1]), start[2]
        e = smooth((fr_ - T_START) / TRAVEL)
        loc = catmull(pts, e); tgt = Vector(start[1]).lerp(Vector(arrive[1]), smooth(e * 1.1)); lens = start[2] + (arrive[2] - start[2]) * e
        return loc, tgt, lens
    e = smooth((fr_ - T_ARRIVE) / (LAST - T_ARRIVE))
    return Vector(arrive[0]).lerp(Vector(final[0]), e), Vector(arrive[1]).lerp(Vector(final[1]), e), arrive[2] + (final[2] - arrive[2]) * e


for fr_ in range(FIRST, LAST + 1):
    loc, tgt, lens = cam_state(fr_)
    co.location = loc; co.rotation_euler = (tgt - loc).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.dof.focus_distance = (tgt - loc).length
    co.keyframe_insert('location', frame=fr_); co.keyframe_insert('rotation_euler', frame=fr_); cam.keyframe_insert('lens', frame=fr_); cam.dof.keyframe_insert('focus_distance', frame=fr_)
if B == 'murcha':
    cam.shift_y = 0.18  # a bola no terço de baixo, como no vídeo antigo
    key(cam, 'shift_y', 1, 0.0); key(cam, 'shift_y', T_ARRIVE, 0.18)
elif A == 'murcha':
    key(cam, 'shift_y', 1, 0.18); key(cam, 'shift_y', T_START + TRAVEL // 2, 0.0)

# ---------- render ----------
scene.render.engine = 'CYCLES'; cy = scene.cycles; setup_device(scene, ARGS); cy.samples = SAMPLES; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03; cy.max_bounces = 5; cy.volume_bounces = 1; cy.volume_step_rate = 2.0; cy.sample_clamp_indirect = 8.0
scene.render.resolution_x = RES_X; scene.render.resolution_y = RES_Y; scene.render.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'AgX'
key(scene.view_settings, 'exposure', 1, -0.2)
if A == 'cortina':
    key(scene.view_settings, 'exposure', 62, -0.6); key(scene.view_settings, 'exposure', 112, -0.2)
if B == 'melhor':
    r = R0 - 1
    for fr_, ex in ((r + 60, -0.2), (r + 64, 2.0), (r + 70, -0.2)): key(scene.view_settings, 'exposure', fr_, ex)
if B == 'campeao':
    r = R0 - 1
    for fr_, ex in ((r + 54, -0.2), (r + 58, 1.8), (r + 66, -0.1), (LAST, -0.1)): key(scene.view_settings, 'exposure', fr_, ex)
w = bpy.data.worlds.new('W'); scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.003, 0.004, 0.01, 1)
os.makedirs(OUT, exist_ok=True)

t0 = time.time()
if A == 'cortina':  # assa o tecido em ordem, do quadro 1 em diante, antes de qualquer salto de quadro
    for fr_ in range(1, 131): scene.frame_set(fr_)
    print('SIM_TIME', round(time.time() - t0, 1), flush=True)
# onde a insígnia/carta pousa no último quadro (em % do quadro)
scene.frame_set(LAST)
anchors = {'destaques': [(x, y, t) for (x, y), t in zip(DEST, dest_top)], 'time': [(x, y, t) for (x, y), t in zip(TIME, time_top)],
           'murcha': [(BC.x, BC.y, R)], 'melhor': [(MC.x, MC.y, melhor_top)], 'campeao': [(CC.x, CC.y, camp_top)]}[B]  # a base da carta no centro do anel
slots = []
for (x, y, z) in anchors:
    v = world_to_camera_view(scene, co, Vector((x, y, z))); slots.append([round(v.x * 100, 2), round((1 - v.y) * 100, 2)])
json.dump({'seg': SEG, 'first': FIRST, 'last': LAST, 'duration': round((LAST - FIRST + 1) / 30, 3), 'stops': slots,
           'cues': [round((c - FIRST) / 30, 3) for c in CUES]}, open(f'{OUT}/{SEG}-slots.json', 'w'))
if ARGS.get('slots_only') == '1':
    sys.exit(0)

for fr_ in FRAMES:
    p = f'{OUT}/{SEG}_{fr_:04d}.png'
    if os.path.exists(p) and ARGS.get('skip', '1') == '1': continue
    scene.frame_set(fr_); scene.render.filepath = p; t1 = time.time(); bpy.ops.render.render(write_still=True); print('FRAME', fr_, round(time.time() - t1, 1), flush=True)
