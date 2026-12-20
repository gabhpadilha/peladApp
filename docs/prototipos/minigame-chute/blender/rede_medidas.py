"""T1: tira das simulacoes (bruto/rede-*.npz) os numeros do rede-gabarito.md. Uso: python rede_medidas.py"""
import json, os
import numpy as np
A = os.path.dirname(os.path.abspath(__file__)); R = .11
c = np.load(f'{A}/bruto/rede-controle.npz'); d = np.linalg.norm(c['quadros'] - c['rep'], axis=2)
print('controle sem bola, %.1f s: pior no anda %.1f mm' % (len(d) / 30, d.max() * 1000)); r = c['rep']; print('nos', len(r), 'fios', len(c['arestas']))
for b in ('cima_esq', 'cima_dir', 'baixo_dir', 'meio', 'teto', 'fraca'):
    Z, J = np.load(f'{A}/bruto/rede-{b}.npz'), json.load(open(f'{A}/rede-{b}.json')); L, q, rep = Z['log'], Z['quadros'], Z['rep']; t0 = J['toque_s']; t = L[:, 0] - t0
    v = np.linalg.norm(L[:, 4:7], axis=1); F = L[:, 11]; rms = L[:, 10]; D = np.linalg.norm(q - rep, axis=2); k = int(np.ceil(t0 * 30))
    contato = t[(F > 1)]; ip = rms.argmax(); cai = lambda f: next((t[i] for i in range(ip, len(t)) if rms[i] < rms[ip] * f), float('nan'))
    raio = [max(np.linalg.norm(rep[D[k + i] > .03] - Z['bolas'][k], axis=1), default=0) for i in range(5)]
    est = max(np.linalg.norm(q[i][Z['arestas'][:, 0]] - q[i][Z['arestas'][:, 1]], axis=1).max() / .12 - 1 for i in range(k, k + 8)); pas = np.linalg.norm(np.diff(q, axis=0), axis=2) * 30
    print(f"{b:10s} {J['velocidade_kmh']:3d} km/h | afunda {J['afundou_max_m']*100:.0f} cm em {J['t_afundou_max_s']:.3f} s | area {J['area_max_m2']:.1f} m2 | F {J['forca_max_N']} N | bola a 3 m/s em {t[(t>0)&(v<3)][0]:.2f} s, volta a {-L[L[:,0]>t0,5].min():.1f} m/s, "
          f"chao em {t[(t>0)&(L[:,3]<R+.01)][0]:.2f} s, ultimo toque {contato[contato<1.5].max():.2f} s | balanco pico {rms[ip]*100:.1f} cm, metade {cai(.5):.2f} s, um quinto {cai(.2):.2f} s | para em {J['tempo_ate_parar_s']} s | onda (m) {np.round(raio,1)} | fio estica {est*100:.0f}% | no mais rapido {pas[k:].max():.0f} m/s | bola fim {np.round(Z['bolas'][-1],1)} atravessou {J['bola_atravessou']}")
