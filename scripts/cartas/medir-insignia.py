# Mede o selo do topo, o medalhão e a placa de cada peça de insígnia do Gemini (fábrica de insígnias, 2026-12-04).
# Preenche cada área vazia a partir de um ponto de partida (SEEDS, px na peça de 2048) e devolve o centro e o tamanho.
# Uso: python3 scripts/cartas/medir-insignia.py <tol selo> <tol medalhão> <tol placa> <saída.json>  (ex.: 22 30 22 medidas.json)
# Confira SEMPRE desenhando as medidas por cima da peça: se o preenchimento vazar ou ficar curto, corrija à mão (no medalhão,
# o topo do círculo é confiável; o centro = topo + largura/2). Depois cada peça é recortada numa caixa igual para todas,
# centrada no medalhão, para as insígnias terem o mesmo tamanho e o mesmo espaçamento no arco.
import json, sys
from PIL import Image, ImageDraw
import numpy as np
# Pontos de partida aproximados (px na peça original de 2048) dentro de cada área vazia.
SEEDS={"ouro":dict(seal=(1030,440),med=(1016,1016),plate=(1040,1529)),
       "esmeralda":dict(seal=(1030,410),med=(1036,1036),plate=(990,1564)),
       "roxo":dict(seal=(1040,410),med=(1024,1048),plate=(1010,1548)),
       "campeao":dict(seal=(1030,425),med=(1000,1060),plate=(1030,1540))}
def region(im, seed, thresh):
    m=im.copy(); mark=(255,0,255)
    ImageDraw.floodfill(m, seed, mark, thresh=thresh)
    a=np.asarray(m); sel=(a[:,:,0]==255)&(a[:,:,1]==0)&(a[:,:,2]==255)
    ys,xs=np.where(sel); return xs,ys
out={}
for n,sd in SEEDS.items():
    im=Image.open(f"docs/cartas/insignias/destino-natal/pecas/{n}.jpg").convert("RGB")
    r={}
    for key,t in (("seal",int(sys.argv[1])),("med",int(sys.argv[2])),("plate",int(sys.argv[3]))):
        xs,ys=region(im,sd[key],t)
        r[key]=dict(cx=float((xs.min()+xs.max())/2),cy=float((ys.min()+ys.max())/2),w=int(xs.max()-xs.min()),h=int(ys.max()-ys.min()),n=len(xs))
    out[n]=r
print(json.dumps(out))
json.dump(out,open(sys.argv[4],"w"))
