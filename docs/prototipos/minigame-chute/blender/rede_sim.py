"""T1: simula o gol do minigame com o tecido (Cloth) do Blender e a bola acoplada nos dois sentidos.

O Cloth do Blender so empurra o tecido com a bola (nunca a bola com o tecido). Aqui o Python le a rede a cada
quadro da simulacao (480 por segundo), soma a forca dos fios que saem da area encostada na bola, e move a bola.

Uso: python rede_sim.py -- batida=cima_esq [tensao=0.35 massa=0.006 folga=0.0 ...] [saida=bruto/rede]
Gera saida-<batida>.npz (rede e bola a 30 q/s) e blender/rede-<batida>.json.

Eixos: x = direita de quem chuta, y = para dentro do gol (linha do gol em y=0), z = para cima.
Unidades do Cloth: 1 unidade de tempo = 0,0316 s (a gravidade dele e 0,001 x), entao
time_scale = (1/fps)/0,0316 faz 1 quadro valer 1/fps s, e rigidez em N/m = tensao/malha*1000.
"""
import json, sys, time, os
import bpy, bmesh
import numpy as np

A = dict(a.split('=', 1) for a in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []))
F = lambda k, d: float(A.get(k, d))
AQUI = os.path.dirname(os.path.abspath(__file__))
W, H, D, CELL, R, M = 7.32, 2.44, 2.0, 0.12, 0.11, 0.43
FPS, TU = int(F('fps', 480)), 1000 ** -0.5
KMH = 1 / 3.6

# nome: (posicao em que cruza a linha do gol, velocidade km/h, inclinacao vertical em graus, lateral em graus)
BATIDAS = {
    'cima_esq':   ((-3.05, 2.05), 110, 3, -8),
    'cima_dir':   ((3.05, 2.05), 110, 3, 8),
    'baixo_dir':  ((3.0, 0.35), 90, -1, 10),
    'meio':       ((0.3, 1.25), 70, 2, 1),
    'teto':       ((-0.8, 2.05), 80, 17, -3),
    'controle':   ((0, 9.0), 1, 0, 0),              # sem bola: confere que a rede parada fica parada
    'fraca':      ((1.0, 0.7), 40, 4, 4),
}
nome = A.get('batida', 'meio')
(x0, z0), kmh, elev, lat = BATIDAS[nome]

TENSAO = F('tensao', 0.5)      # EA do fio em kN
CISALHA = F('cisalha', 0.004)   # diagonal do quadrado: quase nada (malha de no, o quadrado vira losango)
MASSA = F('massa', 0.005)       # kg por no
FOLGA = F('folga', -0.02)         # 0.01 = fio 1% mais comprido que o vao
AM_FIO = F('am_fio', 0.06)
AR = F('ar', 0.03)
CORDA = F('corda', 0.35)        # quanto a corda de cima do fundo segura (1 = presa)
BARRA = F('barra', 0.5)        # corda pesada na barra da rede: segura embaixo sem prender (0 = solta)
QUAL = int(F('qualidade', 10))
DEVOLVE = F('devolve', 0.05)     # parte da forca que a rede devolve quando empurra a bola de volta
DUR, PREP = F('dur', 4.0), F('prep', 1.0)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = FPS
PREPF, TOTF = int(PREP * FPS), int(DUR * FPS)
sc.frame_start, sc.frame_end = 1, PREPF + TOTF + 10

# ---------- rede: caixa de quadrados (teto, fundo e lados), malha de 12 cm ----------
nx, nz, ny = round(W / CELL), round(H / CELL), round(D / CELL)
ids, V = {}, []
def no(i, j, k):  # i: x, j: y (fundo), k: z
    key = (i, j, k)
    if key not in ids:
        ids[key] = len(V); V.append((-W / 2 + W * i / nx, D * j / ny, H * k / nz + 0.004))
    return ids[key]
FC = []
for i in range(nx):
    for k in range(nz): FC.append([no(i, ny, k), no(i + 1, ny, k), no(i + 1, ny, k + 1), no(i, ny, k + 1)])
    for j in range(ny): FC.append([no(i, j, nz), no(i, j + 1, nz), no(i + 1, j + 1, nz), no(i + 1, j, nz)])
for j in range(ny):
    for k in range(nz):
        FC.append([no(0, j, k), no(0, j + 1, k), no(0, j + 1, k + 1), no(0, j, k + 1)])
        FC.append([no(nx, j, k), no(nx, j, k + 1), no(nx, j + 1, k + 1), no(nx, j + 1, k)])
me = bpy.data.meshes.new('rede'); me.from_pydata(V, [], FC); me.update()
rede = bpy.data.objects.new('rede', me); sc.collection.objects.link(rede)
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
V = np.array(V); E = np.array([tuple(e.vertices) for e in me.edges])
DG = np.array([p for f in FC for p in ((f[0], f[2]), (f[1], f[3]))])
L0 = np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1) * (1 + FOLGA)
LD = np.linalg.norm(V[DG[:, 0]] - V[DG[:, 1]], axis=1) * (1 + FOLGA)

g = rede.vertex_groups.new(name='preso')
for (i, j, k), v in ids.items():
    if j == 0 or (j == ny and i in (0, nx)): g.add([v], 1.0, 'REPLACE')         # traves, travessao e postes de tras
    elif k == 0 and BARRA > 0: g.add([v], BARRA, 'REPLACE')
    elif j == ny and k == nz: g.add([v], CORDA, 'REPLACE')                        # corda de cima do fundo (cede)
# perto dos postes e das cordas a malha e reforcada (senao o quadrado colado no poste estica sem limite e rasga)
TMAX = F('tensao_borda', 2.0); FAIXA = F('faixa', 0.8)
dpos = np.minimum.reduce([np.hypot(np.abs(V[:, 0]) - W / 2, V[:, 1] - D), np.hypot(V[:, 1] - D, V[:, 2] - H), V[:, 1], V[:, 2] + 0.3])
reforco = np.clip(1 - dpos / FAIXA, 0, 1)
gr = rede.vertex_groups.new(name='reforco')
for i, w in enumerate(reforco): gr.add([i], float(w), 'REPLACE')
mod = rede.modifiers.new('tecido', 'CLOTH'); st = mod.settings
st.quality = QUAL; st.time_scale = (1 / FPS) / TU
st.mass = MASSA; st.air_damping = AR
st.bending_model = 'ANGULAR'
st.tension_stiffness = st.compression_stiffness = TENSAO
st.compression_stiffness = TENSAO * F('compressao', 0.05)   # fio empurrado dobra, nao empurra
st.vertex_group_structural_stiffness = 'reforco'; st.tension_stiffness_max = TMAX; st.compression_stiffness_max = TMAX * 0.05
st.shear_stiffness_max = CISALHA
st.shear_stiffness = CISALHA; st.bending_stiffness = F('dobra', 0.0)
st.tension_damping = st.compression_damping = AM_FIO; st.shear_damping = AM_FIO * 0.1; st.bending_damping = 0
st.vertex_group_mass = 'preso'; st.pin_stiffness = F('pino', 1.0)
st.shrink_min = -FOLGA
col = mod.collision_settings
col.use_collision = True; col.distance_min = 0.015; col.collision_quality = 4; col.use_self_collision = False
mod.point_cache.frame_start, mod.point_cache.frame_end = 1, sc.frame_end

def colisor(o, atrito):
    o.modifiers.new('col', 'COLLISION'); o.collision.thickness_outer = 0.004
    o.collision.cloth_friction = atrito; o.collision.use_culling = False; o.collision.damping = 0.2
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 1.5, 0)); chao = bpy.context.object
chao.scale = (12, 7, 1); colisor(chao, 25)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=R, location=(0, -3, 1)); bola = bpy.context.object
colisor(bola, 12)

def le_rede():
    dg = bpy.context.evaluated_depsgraph_get(); m = rede.evaluated_get(dg).data
    a = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', a)
    return a.reshape(-1, 3).astype(float)

# A bola so empurra o tecido se o movimento vier de um driver (ou keyframes ja prontos): mexer em location na mao,
# por handler ou por keyframe novo, faz o Blender reavaliar a bola no quadro anterior e ele perde a velocidade dela.
CAMINHO = {}
bpy.app.driver_namespace['caminho'] = lambda f, i: CAMINHO.get(int(round(f)), (0.0, -3.0, 1.0))[i]
for i in range(3): bola.driver_add('location', i).driver.expression = 'caminho(frame, %d)' % i
def poe(quadro, p): CAMINHO[quadro] = tuple(float(c) for c in p)
poe(1, (0, -3, 1))
# assenta na propria rodada, com muito amortecimento, e so depois baixa para o normal. Guardar o repouso e recomecar dele
# (shape key de repouso) muda o equilibrio do tecido: a rede cai de novo quando a batida comeca
ks = [(1, F('ar_rep', 0.3), 0.5), (PREPF - int(0.1 * FPS), F('ar_rep', 0.3), 0.5), (PREPF, AR, AM_FIO)]
for q, ar, am in ks:
    st.air_damping, st.tension_damping, st.compression_damping = ar, am, am
    for prop in ('air_damping', 'tension_damping', 'compression_damping'): st.keyframe_insert(prop, frame=q)

dt = 1 / FPS
KE = (TENSAO + (reforco[E[:, 0]] + reforco[E[:, 1]]) / 2 * (TMAX - TENSAO)) / CELL * 1000; KD = np.full(len(DG), CISALHA / LD.mean() * 1000)
def forca(p, dentro):
    """Forca (N) que os fios fazem na area da rede encostada na bola (o que passa para a bola)."""
    f = np.zeros(3)
    for P, L, K in ((E, L0, KE), (DG, LD, KD)):
        a, b = dentro[P[:, 0]], dentro[P[:, 1]]
        s = a != b
        if not s.any(): continue
        i = np.where(a[s], P[s, 0], P[s, 1]); o = np.where(a[s], P[s, 1], P[s, 0])
        d = p[o] - p[i]; l = np.linalg.norm(d, axis=1); e = np.maximum(l - L[s], 0)
        f += (K[s] * e / l)[:, None].__mul__(d).sum(0)
    return f

t0 = time.time()
for fr in range(1, PREPF + 1): sc.frame_set(fr)
rep = le_rede()
print(nome, 'repouso: teto cai %.1f cm, fundo sai %.1f cm, %.0fs' % (
    100 * (H - rep[V[:, 2] > H - .01][:, 2].min()), 100 * np.abs(rep[V[:, 1] > D - .01][:, 1] - D).max(), time.time() - t0), flush=True)

v = kmh * KMH * np.array([np.sin(np.radians(lat)) * np.cos(np.radians(elev)), np.cos(np.radians(lat)) * np.cos(np.radians(elev)), np.sin(np.radians(elev))])
ATRASO = 0.1 if nome != 'controle' else 40                                      # comeca 0,1 s antes da linha do gol
pos = np.array([x0, 0, z0]) - v * ATRASO; pos[2] = max(pos[2], R)
poe(PREPF, pos); antes = rep.copy(); tocava = np.zeros(len(V), bool)
quadros, bolas, linha = [rep.copy()], [pos.copy()], []
pan = np.array([p[1] > D - .01 for p in V])
normais = np.zeros_like(V); normais[V[:, 1] > D - .01] += (0, 1, 0); normais[V[:, 2] > H - .01] += (0, 0, 1)
normais[V[:, 0] < -W / 2 + .01] += (-1, 0, 0); normais[V[:, 0] > W / 2 - .01] += (1, 0, 0)
normais /= np.linalg.norm(normais, axis=1)[:, None]
E0 = .5 * M * v @ v; t_toque = None; vazou = False; imp_max = 0
for n in range(1, TOTF + 1):
    vel = v.copy()
    pos = pos + v * dt
    if pos[2] < R:                                  # grama: quica pouco e rola perdendo velocidade
        pos[2] = R
        if v[2] < 0: v[2] *= -0.45 if v[2] < -0.6 else 0
        v[:2] *= 1 - 2.0 * dt
    poe(PREPF + n, pos); sc.frame_set(PREPF + n)
    p = le_rede()
    dist = np.linalg.norm(p - pos, axis=1)
    dentro = dist < R + 0.045
    if dentro.any() and t_toque is None: t_toque = n * dt
    f = forca(p, dentro)
    q = dist.argmin(); pen = R - 0.004 - dist[q]            # no que nao conseguiu sair da frente (poste, corda): segura a bola
    if pen > 0:
        nn = (pos - p[q]) / max(dist[q], 1e-4); pos = pos + nn * pen
        if v @ nn < 0: v = v - nn * (v @ nn) * 0.6
    novos = dentro & ~tocava
    if novos.any():                                 # os nos que acabam de encostar ganham a velocidade da bola
        vn = (p - antes) / dt
        # so o que ainda nao tinha sido arrancado: limita a massa efetiva
        v += (MASSA * (np.clip(vn[novos], -40, 40) * 0 - v) * 1.0).sum(0) / (M + MASSA * novos.sum()) * 0.5
    tocava = dentro
    # histerese: os nos da malha apertam e escorregam, entao a rede devolve so uma parte da forca que recebeu
    if f @ v > 0: f = f * DEVOLVE
    a = f / M; a_n = np.linalg.norm(a)
    if a_n > 6000: a *= 6000 / a_n
    v = v + a * dt + np.array([0, 0, -9.81]) * dt
    v *= 1 - 0.0129 * np.linalg.norm(v) * 0.3 * dt / M * .5     # arrasto do ar
    if dentro.any(): v *= 1 - F('am_bola', 2.0) * dt             # malha raspando na bola
    imp_max = max(imp_max, np.linalg.norm(f))
    ec = .5 * M * v @ v
    desl = p - rep; mag = np.linalg.norm(desl, axis=1)
    af = np.max(np.einsum('ij,ij->i', desl, normais)[dentro]) if dentro.any() else 0.0
    if pos[1] > D + 1.6 or abs(pos[0]) > W / 2 + 1.6 or pos[2] > H + 1.4: vazou = True
    linha.append((n * dt, *pos, *v, af, mag.max(), (mag > .03).sum(), np.sqrt((mag ** 2).mean()), np.linalg.norm(f), ec))
    if n % (FPS // 30) == 0: quadros.append(p); bolas.append(pos.copy())
    antes = p
    if n % FPS == 0: print(nome, 't=%.1f bola %s v=%.1f max=%.2f rms=%.3f  %.0fs' % (n * dt, np.round(pos, 2), np.linalg.norm(v), mag.max(), linha[-1][10], time.time() - t0), flush=True)

L = np.array(linha); quadros = np.array(quadros); bolas = np.array(bolas)
area_no = CELL * CELL
# a bola ficou do lado de dentro? projeta contra a rede no fim
fora = bool(bolas[-1][1] > D + .9 or abs(bolas[-1][0]) > W / 2 + .9 or bolas[-1][2] > H + .5)
# parou: a partir de quando nenhum no anda mais de 2 cm de um quadro (1/30 s) para o outro + oscilacao rms < 0,6 cm
passo = np.linalg.norm(np.diff(quadros, axis=0), axis=2)
mexe = np.sqrt((passo ** 2).mean(1)) * 30           # velocidade rms da rede, m/s
quieto = np.where(mexe > 0.05)[0]
t_par = float((quieto[-1] + 1) / 30 - (t_toque or 0)) if len(quieto) else 0.0
i30 = np.arange(1, len(quadros)) * (FPS // 30) - 1
res = dict(
    batida=nome, velocidade_kmh=kmh, eixos='x direita de quem chuta, y para dentro do gol (linha em 0), z para cima; metros',
    toque_s=round(t_toque or 0, 3), afundou_max_m=round(float(L[:, 7].max()), 3), t_afundou_max_s=round(float(L[L[:, 7].argmax(), 0] - (t_toque or 0)), 3),
    rede_desl_max_m=round(float(L[:, 8].max()), 3), area_max_m2=round(float(L[:, 9].max() * area_no), 2),
    forca_max_N=round(float(imp_max)), tempo_ate_parar_s=round(t_par, 2), parou_dentro_do_tempo=bool(t_par < DUR - (t_toque or 0) - .1),
    bola_atravessou=bool(vazou or fora),
    tecido=dict(tensao=TENSAO, cisalhamento=CISALHA, massa_no_kg=MASSA, folga=FOLGA, amort_fio=AM_FIO, amort_ar=AR, corda=CORDA, barra=BARRA, tensao_borda=TMAX, faixa_reforco_m=FAIXA, devolve=DEVOLVE, qualidade=QUAL, fps_sim=FPS),
    quadros=[dict(t=round(i / 30, 3), bola=[round(float(c), 3) for c in bolas[i]],
                  afundou=round(float(L[i30[i - 1], 7]), 3) if i else 0, area=round(float(L[i30[i - 1], 9] * area_no), 2) if i else 0,
                  balanco=round(float(L[i30[i - 1], 10]), 4) if i else 0) for i in range(len(quadros))])
saida = A.get('saida', os.path.join(AQUI, 'bruto/rede'))
np.savez_compressed(f'{saida}-{nome}.npz', quadros=quadros.astype(np.float32), bolas=bolas, arestas=E, log=L, rep=rep)
if A.get('json', '1') == '1':
    with open(os.path.join(AQUI, f'rede-{nome}.json'), 'w') as fp: json.dump(res, fp, separators=(',', ':'), ensure_ascii=False)
r = {k: v for k, v in res.items() if k not in ('quadros', 'eixos', 'tecido')}
print('RES', json.dumps(r), 'bola fim', np.round(bolas[-1], 2), 'vy min %.1f' % L[:, 5].min(), '%.0fs' % (time.time() - t0), flush=True)
