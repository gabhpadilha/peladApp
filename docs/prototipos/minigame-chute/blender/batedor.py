"""T2: monta os 5 chutes do batedor a partir dos movimentos do Mixamo e ajusta cada um para o canto.

Para cada clipe: arranca do `idle`, corre (passada do `jog`), funde no chute certo, gira a corrida e o corpo para o canto,
trava os pes no chao (IK de dois ossos), inclina o tronco e poe a bola no ponto que o pe bate.
Tudo em metros, com a bola na origem. No Blender o gol fica em -Y e a direita do batedor e -X; no glb vira +Z e -X.
Uso: python batedor.py [-- clipe=pen_left previa=1]
Gera bruto/batedor-clipes.json (entra no glb pelo batedor-glb.mjs) e ../assets/batedor.json.
"""
import bpy, sys, os, json, math
import numpy as np
from mathutils import Vector as Ve, Quaternion as Q, Matrix
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from comum import *
A = dict(a.split('=', 1) for a in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []))
PRE = 'mixamorig7:'; R = .11; Z = Ve((0, 0, 1)); rad = math.radians
liso = lambda t: (lambda x: x * x * (3 - 2 * x))(min(1, max(0, t)))

# corrida: graus para a direita em que ele corre (0 = reto para o gol). corpo: giro do chute. sai: direcao da bola (+ direita).
# base/contato: movimento e quadro do Mixamo em que o pe acha a bola. tronco: (frente, giro para a direita, lado direito) em graus.
CLIPES = {
    'pen_left': dict(base='kick', ini=3.0, contato=22.9, fim=46, voltas=0, entra=10.0, corrida=20, corpo=-13, sai=-15, ritmo=1.12,
                     bate='dentro', tronco=(13, -12, 0), depois=(10, -22, 0), texto='cruzado de parte interna, corpo fechando por cima da bola'),
    'pen_right': dict(base='pass', ini=9.0, contato=14.7, fim=40, voltas=1, entra=8.0, corrida=46, corpo=20, sai=15, ritmo=1.12,
                      bate='dentro', tronco=(2, 12, 4), depois=(-2, 18, 4), apoio=12, texto='parte interna aberta, quadril e pe de apoio virados para o canto direito'),
    'pen_center_power': dict(base='strike_jog', ini=1.0, contato=13.35, fim=38, voltas=1, entra=26.0, corrida=14, corpo=5, sai=0, ritmo=1.15,
                      bate='peito', tronco=(-10, 0, 0), depois=(-12, 0, 0), texto='peito do pe, corpo inclinado para tras'),
    'fk_curl': dict(base='chip', ini=1.0, contato=15.75, fim=46, voltas=2, entra=26.0, corrida=52, corpo=34, sai=5, ritmo=1.15,
                    bate='dentro', tronco=(0, 8, -10), depois=(4, -14, -6), texto='parte interna enrolando a bola por cima da barreira'),
    'fk_power': dict(base='strike_jog', ini=1.0, contato=13.35, fim=38, voltas=2, entra=26.0, corrida=32, corpo=10, sai=2, ritmo=1.25,
                     bate='peito', tronco=(8, -4, 0), depois=(6, -10, 0), texto='peito do pe, corpo por cima da bola'),
}

# ---------- leitura dos movimentos: rotacao de cada osso em relacao ao pai, e o quadril no mundo ----------
def le_clipe(nome):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f'{AQUI}/bruto/fbx/{nome}.fbx')
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); a, b = map(int, arm.animation_data.action.frame_range); sc = bpy.context.scene; fs = []
    for f in range(a, b + 1):
        sc.frame_set(f); W = arm.matrix_world; M = {p.name: W @ p.matrix for p in arm.pose.bones}; q, bs = {}, {}
        for p in arm.pose.bones:
            if p.parent: bs[p.name] = p.matrix_basis.to_quaternion(); q[p.name] = (M[p.parent.name].to_quaternion().inverted() @ M[p.name].to_quaternion()).normalized()
        h = M[PRE + 'Hips']; fs.append(dict(q=q, base=bs, hq=h.to_quaternion(), hp=h.translation.copy()))
    return fs
BR = {n: le_clipe(n) for n in ('idle', 'jog', 'kick', 'strike_jog', 'chip', 'pass')}

bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f'{AQUI}/bruto/fbx/adam_tpose.fbx')
ARM = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); W0 = ARM.matrix_world.copy(); OSSOS = [b.name for b in ARM.data.bones]; PAI, OFF, RREL = {}, {}, {}
for b in ARM.data.bones:
    if b.parent: rel = b.parent.matrix_local.inverted() @ b.matrix_local; PAI[b.name] = b.parent.name; OFF[b.name] = rel.translation * W0.to_scale()[0]; RREL[b.name] = rel.to_quaternion()
LADO = {'E': ['LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase'], 'D': ['RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase']}

def mistura(a, b, t):
    return dict(q={k: a['q'][k].slerp(b['q'][k], t) if a['q'][k].dot(b['q'][k]) >= 0 else a['q'][k].slerp(-b['q'][k], t) for k in a['q']},
                hq=a['hq'].slerp(b['hq'] if a['hq'].dot(b['hq']) >= 0 else -b['hq'], t), hp=a['hp'].lerp(b['hp'], t))
def em(fs, f):   # quadro fracionario (contado de 1)
    f = min(max(f, 1), len(fs)); i = int(f) - 1; t = f - 1 - i
    return mistura(fs[i], fs[min(i + 1, len(fs) - 1)], t) if t > 1e-6 else dict(q=dict(fs[i]['q']), hq=fs[i]['hq'].copy(), hp=fs[i]['hp'].copy())

def fk(f):
    P, G = {}, {}
    for b in OSSOS:
        if b not in PAI: P[b], G[b] = f['hp'], f['hq']
        else: p = PAI[b]; G[b] = G[p] @ f['q'][b]; P[b] = P[p] + G[p] @ OFF[b]
    return P, G

def gira_mundo(f, osso, rot):
    """Aplica uma rotacao do mundo num osso (mantendo onde ele esta)."""
    _, G = fk(f)
    if osso not in PAI: f['hq'] = rot @ f['hq']
    else: f['q'][osso] = G[PAI[osso]].inverted() @ rot @ G[osso]

def ik(f, lado, alvo, giro_pe=None):
    """Leva o tornozelo ate o alvo dobrando o joelho no mesmo plano; o pe continua com a rotacao que tinha."""
    c, j, t, _ = (PRE + n for n in LADO[lado]); P, G = fk(f); pe = (giro_pe @ G[t]) if giro_pe else G[t]
    a, b, d = P[c], P[j], P[t]; l1, l2 = (b - a).length, (d - b).length; v = alvo - a; D = min(v.length, (l1 + l2) * .999); D = max(D, abs(l1 - l2) + .01)
    atual = (b - a).angle(d - b); quero = math.pi - math.acos(max(-1, min(1, (l1 * l1 + l2 * l2 - D * D) / (2 * l1 * l2))))
    eixo = (b - a).cross(d - b)
    if eixo.length < 1e-5: eixo = G[c] @ Ve((1, 0, 0))
    gira_mundo(f, j, Q(eixo.normalized(), quero - atual)); P, _ = fk(f)
    gira_mundo(f, c, (P[t] - a).rotation_difference(v)); _, G = fk(f); f['q'][t] = G[j].inverted() @ pe
    return (v.length - D)

def monta(nome, C):
    """Junta arranque + corrida + chute. Devolve os quadros a 30 por segundo e o indice do contato."""
    jog, base, parado = BR['jog'], BR[C['base']], BR['idle']; n = len(jog) - 1
    def passo(f):  # jog em laco: quadro continuo, com o avanco acumulado
        k = int((f - 1) // n); p = em(jog, (f - 1) % n + 1); p['hp'] = p['hp'] + Ve((0, jog[-1]['hp'].y - jog[0]['hp'].y, 0)) * k; return p
    fim_jog = C['entra'] + n * max(0, C['voltas'] - (1 if C['entra'] > 20 else 0)) if C['entra'] > 20 else C['entra'] + n * C['voltas']
    X = 5                                       # quadros de fusao entre a corrida e o chute
    tj, f, v = [], 1.0, .35                     # a corrida acelera: do passo lento ate o ritmo do clipe
    while f < fim_jog: tj.append(f); v = min(C['ritmo'], v + .13); f += v
    ts = [C['contato']]
    while ts[0] - C['ritmo'] > C['ini']: ts.insert(0, ts[0] - C['ritmo'])
    nc = len(ts) - 1; f = C['contato']; v = C['ritmo']
    while f < C['fim']: v = max(1, v - .02); f += v; ts.append(min(f, C['fim']))
    J, S = [passo(f) for f in tj], [em(base, f) for f in ts]
    # o toque no chao vem do movimento de origem: ponta do pe baixa e quase parada
    def toca(q, ant, l):
        a, b = fk(q)[0][PRE + LADO[l][3]], fk(ant)[0][PRE + LADO[l][3]]; return a.z < .034 and (a - b).length < .022
    marca = lambda L: [{l: toca(L[i], L[i - 1] if i else L[1], l) for l in 'ED'} for i in range(len(L))]
    MJ, MS = marca(J), marca(S); ini = len(J) - X; T = ini + len(S); out, M, seg = [], [], []
    for i in range(T):
        if i < ini: p, m, w = J[i], MJ[i], 0
        elif i >= len(J): p, m, w = S[i - ini], MS[i - ini], 1
        else: w = liso((i - ini + 1) / (X + 1)); p = mistura(J[i], S[i - ini], w); m = MJ[i] if w < .5 else MS[i - ini]
        out.append(p); M.append(dict(m)); seg.append(w)
    vel = []
    for i in range(T):
        a = (J[i]['hp'] - J[i - 1]['hp']) if 0 < i < len(J) else None; b = (S[i - ini]['hp'] - S[i - ini - 1]['hp']) if i - ini > 0 else None
        vel.append(Ve((0, 0, 0)) if i == 0 else a if b is None else b if a is None else a.lerp(b, seg[i]))
    c = ini + nc
    # giro: corre no angulo da corrida e vira para o angulo do corpo no ultimo passo, antes de plantar o pe
    G = [-rad(C['corrida'] + (C['corpo'] - C['corrida']) * liso((i - (c - 16)) / 11)) for i in range(T)]; pos = Ve((0, 0, 0))
    for i, p in enumerate(out):
        g = Q(Z, G[i]); v = vel[i].copy(); v.z = 0; pos = pos + g @ v; p['hp'] = Ve((pos.x, pos.y, p['hp'].z)); p['hq'] = g @ p['hq']
    # arranque: sai da pose parada (a mesma do idle no quadro 1)
    # (as rotacoes saem da base de cada osso, como no idle do jogador.glb, para a passagem do idle para o chute nao saltar)
    i0 = em(parado, 1); i0['q'] = {b: (RREL[b] @ parado[0]['base'][b]).normalized() for b in i0['q']}; g = Q(Z, G[0]); i0['hp'] = out[0]['hp'] + Ve((0, 0, i0['hp'].z - out[0]['hp'].z)); i0['hq'] = g @ i0['hq']
    for i in range(9): w = liso(i / 8); k = mistura(i0, out[i], w); k['hp'].x, k['hp'].y = out[i]['hp'].x, out[i]['hp'].y; out[i] = k
    for l in 'ED': M[0][l] = True
    for i in range(1, 4): M[i]['D'] = True
    return out, M, c, T

def envelope(i, c, antes, depois): return liso((i - (c - antes)) / (antes * .8)) if i <= c else 1 - liso((i - c) / depois)

def ajusta(F, M, c, C):
    T = len(F)
    # tronco e quadril: entra antes do contato; depois do contato vai para o angulo de "depois" e volta ao natural
    for i, f in enumerate(F):
        a = liso((i - (c - 8)) / 7); b = liso((i - c) / 5); s = 1 - liso((i - c - 12) / 14)
        ang = [((1 - b) * x + b * y) * a * s for x, y in zip(C['tronco'], C['depois'])]
        g = Q(Z, -rad(C['corrida'] + (C['corpo'] - C['corrida']) * liso((i - (c - 16)) / 11))); dir_, fre = g @ Ve((-1, 0, 0)), g @ Ve((0, -1, 0))
        rot = lambda k: Q(Z, -rad(ang[1] * k)) @ Q(dir_, -rad(ang[0] * k)) @ Q(fre, rad(ang[2] * k))
        for o in ('Spine', 'Spine1', 'Spine2'): gira_mundo(f, PRE + o, rot(1 / 3))
        gira_mundo(f, PRE + 'Head', rot(-.6))
    # pes travados: cada apoio fica num ponto so; entre dois apoios a correcao passa suave de um para o outro
    for l in 'ED':
        toe = PRE + LADO[l][3]; pts = [fk(f)[0][toe].copy() for f in F]; ok = [m[l] for m in M]
        for i in range(1, T - 1):
            if ok[i - 1] and ok[i + 1]: ok[i] = True
        iv, i = [], 0
        while i < T:
            if ok[i]:
                j = i
                while j + 1 < T and ok[j + 1]: j += 1
                iv.append((i, j)); i = j + 1
            else: i += 1
        off = [None] * T
        for a, b in iv:
            m = pts[(a + b) // 2] if a else pts[0]
            for i in range(a, b + 1): off[i] = Ve((m.x - pts[i].x, m.y - pts[i].y, 0))
        ks = [i for i in range(T) if off[i] is not None]
        for i in range(T):
            if off[i] is None:
                a = max([k for k in ks if k < i], default=None); b = min([k for k in ks if k > i], default=None)
                off[i] = Ve((0, 0, 0)) if a is None and b is None else off[b].copy() if a is None else off[a].copy() if b is None else off[a].lerp(off[b], liso((i - a) / (b - a)))
        falta = []
        for i, f in enumerate(F):
            P, _ = fk(f); alvo = P[PRE + LADO[l][2]] + off[i]
            d = min(P[toe].z - .012, P[PRE + LADO[l][2]].z - .075)              # nem a ponta nem o calcanhar entram no chao
            if d < 0: alvo.z -= d
            giro = None
            if l == 'E' and C.get('apoio'): giro = Q(Z, -rad(C['apoio'] * envelope(i, c, 7, 18)))   # pe de apoio aponta para o canto
            f['falta' + l] = max(0, (alvo - P[PRE + LADO[l][0]]).length - ((P[PRE + LADO[l][1]] - P[PRE + LADO[l][0]]).length + (P[PRE + LADO[l][2]] - P[PRE + LADO[l][1]]).length) * .998)
            f['alvo' + l], f['giro' + l] = alvo, giro
    # se a perna nao alcanca, o quadril desce um pouco (suave), em vez de o pe escorregar
    b = np.array([max(f['faltaE'], f['faltaD']) for f in F]); b = np.array([max(b[max(0, i - 4):i + 5]) for i in range(T)]); b = np.convolve(np.pad(b, 4, 'edge'), np.ones(9) / 9, 'valid') * 1.15
    for i, f in enumerate(F): f['hp'].z -= min(b[i], .09)
    for f in F:
        for l in 'ED': ik(f, l, f['alvo' + l], f['giro' + l])
    return float(b.max())

# ---------- personagem: aplica os quadros e le a malha do tenis ----------
ARM.animation_data_clear()     # o FBX traz uma acao (pose em T) que voltaria na hora do render
TENIS = bpy.data.objects['Ch08_Sneakers']; WI = W0.inverted()
for pb in ARM.pose.bones: pb.rotation_mode = 'QUATERNION'
def veste(f, desl=Ve((0, 0, 0))):
    for pb in ARM.pose.bones:
        if pb.parent: pb.matrix_basis = (RREL[pb.name].inverted() @ f['q'][pb.name]).to_matrix().to_4x4()
        else: pb.matrix = WI @ Matrix.LocRotScale(f['hp'] + desl, f['hq'], W0.to_scale())
    bpy.context.view_layer.update()
gd = {g.index for g in TENIS.vertex_groups if 'Right' in g.name}; VD = np.array([sum(g.weight for g in v.groups if g.group in gd) > .5 for v in TENIS.data.vertices])
def tenis():
    e = TENIS.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.data; a = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', a); w = np.array(e.matrix_world)
    a = a.reshape(-1, 3) @ w[:3, :3].T + w[:3, 3]; return a[VD], a[~VD]

def poe_bola(F, c, C):
    """Acha onde a bola tem que estar: encostada no tenis, na direcao em que ela sai, sem o pe entrar nela antes do contato."""
    d = np.array([-math.sin(rad(C['sai'])), -math.cos(rad(C['sai']))]); per = np.array([-d[1], d[0]])
    veste(F[c]); pe, _ = tenis(); P, _ = fk(F[c]); meio = np.array((P[PRE + 'RightFoot'].lerp(P[PRE + 'RightToeBase'], .62 if C['bate'] == 'dentro' else .55)).xy)
    def folga(v, ctr): return np.linalg.norm(v - np.array([*ctr, R]), axis=1).min() - R
    s = .6
    while s > 0 and folga(pe, meio + d * s) > 0: s -= .002          # aproxima a bola ate encostar
    return meio + d * (s + .002)

saida, meta = {}, {}
so = A.get('clipe')
for nome, C in CLIPES.items():
    if so and nome not in so.split(','): continue
    F, M, c, T = monta(nome, C); desce = ajusta(F, M, c, C); bola = poe_bola(F, c, C); D = Ve((-bola[0], -bola[1], 0))
    for f in F: f['hp'] = f['hp'] + D
    # sola no chao: sobe so o pe que entrou na grama (medido na malha), suave entre quadros
    for _ in range(2):
        fundo = {'D': np.zeros(T), 'E': np.zeros(T)}
        for i, f in enumerate(F): veste(f); pd, pe = tenis(); fundo['D'][i], fundo['E'][i] = pd[:, 2].min(), pe[:, 2].min()
        for l in 'ED':
            d = np.maximum(0, .001 - fundo[l]); d = np.array([max(d[i], .6 * max(d[max(0, i - 1):i + 2])) for i in range(T)])
            for i, f in enumerate(F):
                if d[i] > 0: ik(f, l, fk(f)[0][PRE + LADO[l][2]] + Ve((0, 0, float(d[i]))))
    # medidas de qualidade: pe na bola antes da hora, pe no chao, pe que escorrega
    entra, chao, perto = 0, 0, []
    for i, f in enumerate(F):
        veste(f); pd, pe = tenis(); chao = min(chao, pd[:, 2].min(), pe[:, 2].min())
        if i <= c:
            g = min(np.linalg.norm(v - np.array([0, 0, R]), axis=1).min() for v in (pd, pe)) - R; perto.append(g); entra = min(entra, g)
    esc = 0
    for l in 'ED':
        p = [fk(f)[0][PRE + LADO[l][3]] for f in F]
        for i in range(1, T):
            if M[i][l] and M[i - 1][l]: esc = max(esc, (p[i] - p[i - 1]).xy.length)
    P, Gm = fk(F[c]); P1, _ = fk(F[c - 1]); t = PRE + 'RightToeBase'; pc, pa = P[PRE + 'RightFoot'].lerp(P[t], .6), P[PRE + 'LeftFoot'].lerp(P[PRE + 'LeftToeBase'], .6)
    vpe = (P[t] - P1[t]) * 30; ap = P[PRE + 'LeftToeBase'] - P[PRE + 'LeftFoot']; passos = 0
    for l in 'ED': passos += sum(1 for i in range(2, c + 1) if M[i][l] and not M[i - 1][l])
    gol = lambda v: dict(direita=round(-v.x, 3), frente=round(-v.y, 3), altura=round(v.z, 3)); ang = lambda v: round(math.degrees(math.atan2(-v.x, -v.y)), 1)
    h0 = F[0]['hp']; i0 = BR['idle'][0]['hp']; g0 = Q(Z, -rad(C['corrida'])); raiz = Ve((h0.x, h0.y, 0)) - g0 @ Ve((i0.x, i0.y, 0))
    meta[nome] = dict(descricao=C['texto'], quadros=T, duracao_s=round((T - 1) / 30, 3), contato_quadro=c, contato_s=round(c / 30, 3), passos=passos,
        pe_chute=gol(pc), pe_apoio=gol(pa), pe_apoio_aponta_graus=ang(ap), velocidade_pe_ms=round(vpe.length, 1), partida=dict(direita=round(-h0.x, 3), frente=round(-h0.y, 3), olha_graus=C['corrida']),
        idle_raiz=dict(direita=round(-raiz.x, 3), frente=round(-raiz.y, 3), gira_graus=C['corrida']), corrida_graus=C['corrida'], bola_sai_graus=C['sai'])
    print('%-17s T=%d contato=%d passos=%d partida=(%.2f dir, %.2f frente) apoio=(%.2f,%.2f) vpe=%.1f dir_pe=%.0f | entra na bola %.1f cm, chao %.1f cm, escorrega %.1f cm/q, quadril desce %.1f cm, folga antes %s' % (
        nome, T, c, passos, -h0.x, -h0.y, -pa.x, -pa.y, vpe.length, ang(vpe), entra * 100, chao * 100, esc * 100, desce * 100, np.round(np.array(perto[-4:]) * 100, 1)), flush=True)
    saida[nome] = F

def lista(F):
    r = dict(n=len(F), quadril=[], ossos={b: [] for b in OSSOS}); WQ = W0.to_quaternion()
    for f in F:
        h = WI @ Matrix.LocRotScale(f['hp'], f['hq'], W0.to_scale()); r['quadril'].append([round(x, 4) for x in h.translation])
        for b in OSSOS: q = (f['q'][b] if b in PAI else WQ.inverted() @ f['hq']).normalized(); r['ossos'][b].append([round(x, 6) for x in (q.x, q.y, q.z, q.w)])
    return r
if not so:
    json.dump({n: lista(F) for n, F in saida.items()} | {'_kick_original': lista(BR['kick']), '_idle_original': lista(BR['idle'][:2]), '_strike_original': lista(BR['strike_jog'])}, open(f'{AQUI}/bruto/batedor-clipes.json', 'w'))
    json.dump(dict(leia='Distancias em metros, a partir do centro da bola no chao. direita = direita de quem chuta, frente = para o gol. Angulos em graus, + para a direita. '
        'Os clipes de chute ja tem a bola na origem e o gol em +Z: ponha o personagem na posicao da bola, gire +Z para o meio do gol e toque o clipe. '
        'idle_raiz e onde por (e quanto girar) o personagem com o clipe idle para ele esperar no mesmo lugar em que o chute comeca.', fps=30, pe_do_chute='direito', clipes=meta),
        open(f'{AQUI}/../assets/batedor.json', 'w'), indent=1, ensure_ascii=False)

if A.get('previa') == '1':
    sc = bpy.context.scene; gpu(sc, 14); sc.render.resolution_x, sc.render.resolution_y = 300, 340; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.30, .36, .44, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7
    bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(material('c', (.05, .16, .04), 1)); cal = material('cal', (.8, .8, .8), 1)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -11, .003)); o = bpy.context.object; o.scale = (40, .12, 1); o.data.materials.append(cal); br = material('tr', (.9, .9, .9), .3)
    for x in (-3.72, 3.72): bpy.ops.mesh.primitive_cylinder_add(radius=.06, depth=2.5, location=(x, -11, 1.25)); bpy.context.object.data.materials.append(br)
    bpy.ops.mesh.primitive_cylinder_add(radius=.06, depth=7.56, location=(0, -11, 2.5), rotation=(0, math.pi / 2, 0)); bpy.context.object.data.materials.append(br)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=R, segments=40, ring_count=20); bola = bpy.context.object; bpy.ops.object.shade_smooth(); bola.data.materials.append(material('b', (1, 1, 1), .4))
    luz_area((-5, 6, 8), (0, 0, 1), 900, 4); luz_area((6, -4, 8), (0, 0, 1), 600, 4)
    cams = [camera((-.2, 5.4, 1.7), (.62, -1, .72), 47), camera((-5.2, .6, 1.2), (.2, .75, .85), 44)]
    for nome, F in saida.items():
        for k, (x, l) in enumerate((((-.2, .62), (30 if nome[:2] == 'fk' else 47)), ((-5.2, .2), (36 if nome[:2] == 'fk' else 44)))): cams[k].data.lens = l; cams[k].location.x = (0.9 if nome[:2] == 'fk' and k == 0 else x[0])
        c = meta[nome]['contato_quadro']; C = CLIPES[nome]; qs = [max(0, c - 22), c - 9, c - 3, c, c + 4, c + 11]; L = [[], []]
        for q in qs:
            veste(F[q]); t = max(0, q - c) / 30; v = 24; bola.location = (-math.sin(rad(C['sai'])) * v * t, -math.cos(rad(C['sai'])) * v * t, R + (3 * t if t else 0))
            for k in (0, 1): sc.camera = cams[k]; f = f'{AQUI}/bruto/tmp/b-{nome}-{k}-{q}.png'; sc.render.filepath = f; bpy.ops.render.render(write_still=True); L[k].append(f)
        tira(L, f'{AQUI}/previas/batedor-{nome}.webp')
