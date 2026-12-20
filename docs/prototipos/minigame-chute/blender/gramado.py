"""T3: gramado de estadio. Modela as folhas num ladrilho de 1,5 m que da a volta nas bordas, fotografa de cima (Cycles)
e grava cor, normal e rugosidade; faixas de corte e desgaste saem de ruido periodico.
Uso: python gramado.py [-- so=folhas|faixas|previa]
"""
import os, sys
import bpy
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from comum import gpu, camera, material, grava, le, luz_area
A = dict(a.split('=', 1) for a in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []))
SAI = os.path.join(AQUI, '..', 'assets', 'gramado'); TMP = os.path.join(AQUI, 'bruto', 'tmp'); os.makedirs(SAI, exist_ok=True)
LAD, PX = 1.5, 1024
rng = np.random.default_rng(7)

def ruido(n, escala, semente, expo=1.0, nx=None):
    """Ruido que repete sem emenda: filtra ruido branco no dominio da frequencia. escala = ciclos tipicos por lado."""
    nx = nx or n; r = np.random.default_rng(semente).normal(size=(n, nx)); f = np.fft.rfft2(r)
    k = np.hypot(np.fft.fftfreq(n, 1 / n)[:, None], np.fft.rfftfreq(nx, 1 / nx)[None]); g = np.exp(-(k / escala) ** 2) * (k > 0) * np.where(k > 0, k, 1) ** (-expo * .5)
    a = np.fft.irfft2(f * g, s=(n, nx)); return a / a.std()
def amostra(t, x, y): n = t.shape[0]; return t[(y / LAD * n).astype(int) % n, (x / LAD * n).astype(int) % n]
s2l = lambda c: np.where(np.asarray(c) <= .04045, np.asarray(c) / 12.92, ((np.asarray(c) + .055) / 1.055) ** 2.4)

def folhas():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; gpu(sc, int(A.get('amostras', 96)))
    tufo, seco, alt = ruido(256, 9, 1), ruido(256, 5, 2), ruido(256, 14, 3)
    N = int(A.get('folhas', 190000)); x, y = rng.uniform(0, LAD, N), rng.uniform(0, LAD, N)
    t = amostra(tufo, x, y); s = amostra(seco, x, y)
    h = (.026 + .004 * amostra(alt, x, y) + rng.normal(0, .004, N)).clip(.012, .042); w = rng.uniform(.0016, .0031, N)
    az = rng.uniform(0, 2 * np.pi, N); inc = rng.gamma(3.2, .17, N).clip(.1, 1.35); gira = rng.uniform(-1.2, 1.2, N)
    # cor (sRGB) por folha: tufos mais claros e mais escuros, algumas folhas secas
    c0, c1, c2 = np.array([.17, .33, .10]), np.array([.31, .50, .16]), np.array([.52, .50, .27])
    m = (.5 + .20 * t + rng.normal(0, .22, N)).clip(0, 1)[:, None]; cor = c0 * (1 - m) + c1 * m
    se = (rng.random(N) < (.035 + .03 * s).clip(.004, .14))[:, None]; cor = np.where(se, c2 * rng.uniform(.75, 1.1, (N, 1)), cor); cor *= rng.uniform(.88, 1.12, (N, 1))
    rug = np.where(se[:, 0], .85, rng.uniform(.48, .68, N))
    # quem esta perto da borda e repetido do outro lado
    ox, oy = [x], [y]; idx = [np.arange(N)]; b = .08
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            if dx or dy:
                X, Y = x + dx * LAD, y + dy * LAD; k = np.where((X > -b) & (X < LAD + b) & (Y > -b) & (Y < LAD + b))[0]; ox.append(X[k]); oy.append(Y[k]); idx.append(k)
    X, Y, I = np.concatenate(ox), np.concatenate(oy), np.concatenate(idx); n = len(I); S = 4
    u = np.linspace(0, 1, S + 1); P = np.zeros((n, S + 1, 2, 3)); larg = np.array([.75, 1, .92, .62, .08])
    px = np.zeros(n); pz = np.zeros(n); ang = inc[I] * .25
    for j in range(S + 1):
        a = az[I] + np.pi / 2 + gira[I] * u[j] * .5
        c = np.stack([X + np.cos(az[I]) * px, Y + np.sin(az[I]) * px, pz], 1); d = np.stack([np.cos(a), np.sin(a), np.sin(gira[I] * u[j]) * .5], 1) * (w[I] * larg[j] * .5)[:, None]
        P[:, j, 0], P[:, j, 1] = c - d, c + d
        px += np.sin(ang) * h[I] / S; pz += np.cos(ang) * h[I] / S; ang = np.minimum(ang + inc[I] * .42, 1.5)
    V = P.reshape(-1, 3); base = np.arange(n)[:, None] * (2 * (S + 1)); q = np.array([[2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2] for j in range(S)]).ravel(); F = (base + q[None]).reshape(-1, 4)
    me = bpy.data.meshes.new('folhas'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F)) * 4); me.update(); me.validate()
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    at = me.attributes.new('cor', 'FLOAT_COLOR', 'POINT'); pt = np.ones((n, S + 1, 2, 4)); pt[..., :3] = s2l(cor[I].clip(0, 1))[:, None, None] * np.linspace(.62, 1.12, S + 1)[None, :, None, None]; at.data.foreach_set('color', pt.ravel())
    at = me.attributes.new('rug', 'FLOAT', 'POINT'); at.data.foreach_set('value', np.repeat(rug[I], 2 * (S + 1)))
    fo = bpy.data.objects.new('folhas', me); sc.collection.objects.link(fo)
    bpy.ops.mesh.primitive_plane_add(size=4, location=(LAD / 2, LAD / 2, 0)); ch = bpy.context.object
    print('folhas', n, flush=True)
    ca = camera((LAD / 2, LAD / 2, 2), (LAD / 2, LAD / 2, 0), 50); ca.rotation_euler = (0, 0, 0); ca.data.type = 'ORTHO'; ca.data.ortho_scale = LAD; sc.camera = ca
    r = sc.render; r.resolution_x = r.resolution_y = PX; r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '8'; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.cycles.use_denoising = False; sc.cycles.filter_width = 1.1
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1)
    # 1) cor: luz branca igual de todo lado, entao sobra a cor da folha com a sombra entre elas
    mt = material('f', (1, 1, 1), .9); nt = mt.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Specular IOR Level'].default_value = 0
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'cor'; nt.links.new(a.outputs['Color'], p.inputs['Base Color']); me.materials.append(mt)
    terra = material('t', tuple(s2l([.10, .15, .05])), 1); ch.data.materials.append(terra)
    bg.inputs[1].default_value = float(A.get('luz', 1.25)); r.filepath = f'{TMP}/g-cor.png'; bpy.ops.render.render(write_still=True)
    # 2) normal (OpenGL, verde para cima) e 3) rugosidade, como emissao pura
    bg.inputs[1].default_value = 0; sc.view_settings.view_transform = 'Raw'
    def emite(qual):
        e = bpy.data.materials.new('e' + qual); e.use_nodes = True; t = e.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); em = t.nodes.new('ShaderNodeEmission'); t.links.new(em.outputs[0], o.inputs[0])
        if qual == 'n':
            g = t.nodes.new('ShaderNodeNewGeometry'); ma = t.nodes.new('ShaderNodeVectorMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = (.5,) * 3; ma.inputs[2].default_value = (.5,) * 3
            t.links.new(g.outputs['Normal'], ma.inputs[0]); t.links.new(ma.outputs[0], em.inputs[0])
        else: at = t.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'rug'; t.links.new(at.outputs['Fac'], em.inputs[0])
        return e
    for q in 'nr':
        me.materials[0] = emite(q); ch.data.materials[0] = emite('n')
        if q == 'r': m2 = bpy.data.materials.new('x'); m2.use_nodes = True; t = m2.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); em = t.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (.95, .95, .95, 1); t.links.new(em.outputs[0], o.inputs[0]); ch.data.materials[0] = m2
        r.filepath = f'{TMP}/g-{q}.png'; bpy.ops.render.render(write_still=True)
    c = le(f'{TMP}/g-cor.png'); media = c[..., :3].mean((0, 1)); print('cor media sRGB', media.round(3))
    # tira a mancha grande do ladrilho (senao ela se repete a vista) e acerta o tom medio
    k = np.fft.rfft2(c[..., :3], axes=(0, 1)); fr = np.hypot(np.fft.fftfreq(PX, 1 / PX)[:, None], np.fft.rfftfreq(PX, 1 / PX)[None]); k *= np.where((fr > 0) & (fr < 4), .45, 1)[..., None]
    c[..., :3] = np.fft.irfft2(k, s=(PX, PX), axes=(0, 1)) + (np.array([.215, .345, .125]) - media); grava(c.clip(0, 1), f'{SAI}/grama-cor.webp', 76)
    nn = le(f'{TMP}/g-n.png'); v = nn[..., :3] * 2 - 1; v[..., 2] = np.abs(v[..., 2]) + .35; v[..., :2] -= v[..., :2].mean((0, 1)); v /= np.linalg.norm(v, axis=2, keepdims=True); nn[..., :3] = v * .5 + .5; grava(nn, f'{SAI}/grama-normal.webp', 66)
    grava(le(f'{TMP}/g-r.png'), f'{SAI}/grama-rugosidade.webp', 45)

def faixas():
    # 11 x 11 m: metade clara, metade escura (5,5 m cada). Multiplica a cor da grama; cinza 1.0 = nao muda.
    n = PX; y = (np.arange(n) + .5) / n * 11; tort = ruido(n, 6, 11)[0] * .035 + ruido(n, 60, 12)[0] * .02
    yy = y[:, None] + tort[None]; s = np.tanh(np.sin(yy / 11 * 2 * np.pi) * 11 / (2 * np.pi) / .05)      # borda de ~10 cm
    # marcas dos rolos da maquina: cada passada tem 1,83 m (5,5 / 3)
    rolo = np.cos(yy / (5.5 / 3) * 2 * np.pi) ** 16 * .025
    v = .86 + .10 * s - rolo + ruido(n, 22, 13) * .016 + ruido(n, 150, 14, .4) * .012
    a = np.ones((n, n, 4)); a[..., 0] = v * 1.0; a[..., 1] = v; a[..., 2] = v * .97; grava(a.clip(0, 1), f'{SAI}/faixas-corte.webp', 78)

def desgaste():
    # 20 x 20 m a partir da linha do gol: x -10..10, z 0..20 (linha de cima da imagem = linha do gol). RGB = palha e terra, alfa = quanto aparece.
    n = PX; x = (np.arange(n) + .5) / n * 20 - 10; z = (np.arange(n)[::-1] + .5) / n * 20; X, Z = np.meshgrid(x, z)
    g = lambda cx, cz, rx, rz: np.exp(-.5 * (((X - cx) / rx) ** 2 + ((Z - cz) / rz) ** 2))
    m = .80 * g(0, 11, .20, .20) + .42 * g(-.35, 11.7, .45, .7) + .20 * g(-1.1, 13, .6, 1.0) + .07 * g(0, 11, 2.2, 2.0)
    raio = np.hypot(X, Z - 11); m += .17 * np.exp(-.5 * ((raio - 9.15) / .5) ** 2) * (Z > 16.3) + .13 * g(0, 18, 3.5, 1.3)       # meia-lua
    m += .50 * g(0, .6, 1.3, .35) + .20 * g(0, 1.2, 2.4, .8)                                                                      # pe do goleiro
    f1, f2, f3 = ruido(n, 40, 21, .6), ruido(n, 140, 22, .3), ruido(n, 330, 23, 0)
    al = m * (1 + .22 * f1 + .42 * f2 + .42 * f3); al = (al - .04).clip(0, .8)
    # tufos arrancados (marca de trava de chuteira)
    r = np.random.default_rng(5)
    for _ in range(420):
        cx, cz = (r.normal(-.4, .9), r.normal(11.7, 1.1)) if r.random() < .6 else (r.normal(0, 4), r.normal(17.6, 1.2)); t = r.uniform(0, np.pi); u = (X - cx) * np.cos(t) + (Z - cz) * np.sin(t); w = -(X - cx) * np.sin(t) + (Z - cz) * np.cos(t)
        al = np.maximum(al, r.uniform(.15, .55) * np.exp(-((u / r.uniform(.03, .07)) ** 2 + (w / r.uniform(.015, .028)) ** 2)) * (1 + .6 * f3).clip(0, 1.5))
    e = (.5 + .18 * f2 + .12 * f3 + .25 * (al - .5)).clip(0, 1)[..., None]
    a = np.ones((n, n, 4)); a[..., :3] = np.array([.43, .42, .22]) * (1 - e) + np.array([.31, .25, .16]) * e; a[..., 3] = al
    im = bpy.data.images.new('d', n, n, alpha=True); im.colorspace_settings.name = 'sRGB'; im.alpha_mode = 'STRAIGHT'; im.pixels.foreach_set(a.astype(np.float32).ravel()); im.file_format = 'WEBP'; im.filepath_raw = os.path.abspath(f'{SAI}/desgaste.webp'); im.save(quality=78)
    print('gravou desgaste', os.path.getsize(f'{SAI}/desgaste.webp') // 1024, 'KB')

def previa():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; gpu(sc, 96); sc.render.resolution_x, sc.render.resolution_y = 1280, 720
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.006, .010, .02, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = 1
    # mundo do Blender: x direita, y = para o gol (z do jogo = 20 - y)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 10, 0)); o = bpy.context.object; o.scale = (30, 20, 1); m = material('g', (1, 1, 1), .9); o.data.materials.append(m); t = m.node_tree; L = t.links.new; p = t.nodes['Principled BSDF']
    geo = t.nodes.new('ShaderNodeNewGeometry')
    def tex(arq, esc, desl=(0, 0), dado=False, ext='REPEAT'):
        mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / esc, 1 / esc, 1); mp.inputs['Location'].default_value = (*desl, 0); L(geo.outputs['Position'], mp.inputs[0])
        i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.abspath(f'{SAI}/{arq}')); i.extension = ext; i.interpolation = 'Cubic'; L(mp.outputs[0], i.inputs[0])
        if dado: i.image.colorspace_settings.name = 'Non-Color'
        return i
    c, f, d = tex('grama-cor.webp', LAD), tex('faixas-corte.webp', 11), tex('desgaste.webp', 20, (.5, 0), ext='CLIP')
    def mix(tipo, fac, a, b):
        x = t.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = tipo
        if isinstance(fac, (int, float)): x.inputs[0].default_value = fac
        else: L(fac, x.inputs[0])
        L(a, x.inputs[6]); L(b, x.inputs[7]); return x.outputs[2]
    def conta(op, a, b):
        x = t.nodes.new('ShaderNodeMath'); x.operation = op; x.use_clamp = op == 'MULTIPLY' and b == 1.35
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: L(v, x.inputs[i])
        return x.outputs[0]
    bw = t.nodes.new('ShaderNodeSeparateColor'); L(c.outputs[0], bw.inputs[0])
    # a cor do desgaste ganha o desenho das folhas (verde linear / 0,097, a media) e a folha alta fica um pouco por cima da terra
    det = conta('ADD', .25, conta('MULTIPLY', conta('MINIMUM', conta('DIVIDE', bw.outputs[1], .097), 2.2), .75))
    dc = t.nodes.new('ShaderNodeVectorMath'); dc.operation = 'SCALE'; L(d.outputs['Color'], dc.inputs[0]); L(det, dc.inputs['Scale'])
    fac = conta('MULTIPLY', conta('SUBTRACT', conta('MULTIPLY', d.outputs['Alpha'], 1.0), conta('MULTIPLY', bw.outputs[1], .5)), 1.35)
    L(mix('MIX', fac, mix('MULTIPLY', 1, c.outputs[0], f.outputs[0]), dc.outputs[0]), p.inputs['Base Color'])
    n = tex('grama-normal.webp', LAD, dado=True); nm = t.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = .8; L(n.outputs[0], nm.inputs[1]); L(nm.outputs[0], p.inputs['Normal'])
    L(tex('grama-rugosidade.webp', LAD, dado=True).outputs[0], p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value = .25
    cal = material('cal', (.75, .77, .74), .9)
    def linha(x0, y0, x1, y1): bpy.ops.mesh.primitive_plane_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, .002)); q = bpy.context.object; q.scale = (abs(x1 - x0) or .12, abs(y1 - y0) or .12, 1); q.data.materials.append(cal)
    linha(-15, 19.94, 15, 19.94); linha(-9.16, 14.5, 9.16, 14.5); linha(-9.16, 14.5, -9.16, 20); linha(9.16, 14.5, 9.16, 20); linha(-15, 3.5, 15, 3.5)
    bpy.ops.mesh.primitive_circle_add(vertices=40, radius=.11, fill_type='NGON', location=(0, 9, .003)); bpy.context.object.data.materials.append(cal)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.11, segments=48, ring_count=24, location=(0, 9, .115)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(material('b', (.9, .9, .9), .3))
    tr = material('tr', (.9, .9, .9), .3)
    for x in (-3.72, 3.72): bpy.ops.mesh.primitive_cylinder_add(radius=.06, depth=2.5, location=(x, 20, 1.25)); bpy.context.object.data.materials.append(tr)
    bpy.ops.mesh.primitive_cylinder_add(radius=.06, depth=7.56, location=(0, 20, 2.5), rotation=(0, np.pi / 2, 0)); bpy.context.object.data.materials.append(tr)
    for x, y in ((-34, -18), (34, -18), (-34, 40), (34, 40)): luz_area((x, y, 30), (0, 11, 0), 17000, 5)
    sc.camera = camera((1.0, 2.6, 1.7), (.1, 13, .0), 30); r = sc.render; r.filepath = f'{TMP}/gramado.png'; bpy.ops.render.render(write_still=True)
    grava(le(r.filepath), f'{AQUI}/previas/gramado.webp', 84)
    c2 = camera((0, 8.2, .75), (0, 9.5, 0), 35); sc.camera = c2; r.filepath = f'{TMP}/gramado-perto.png'; bpy.ops.render.render(write_still=True); grava(le(r.filepath), f'{AQUI}/previas/gramado-perto.webp', 84)

so = A.get('so')
if so in (None, 'folhas'): folhas()
if so in (None, 'faixas'): faixas(); desgaste()
if so in (None, 'previa'): previa()
