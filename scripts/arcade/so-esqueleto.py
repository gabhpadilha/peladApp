"""Tira malha, pele e texturas de um .glb e deixa só o esqueleto e as animações (o corpo é feito no código, em
animation/mannequin.ts). Uso: python3 scripts/arcade/so-esqueleto.py entrada.glb saida.glb"""
import json, struct, sys

data = open(sys.argv[1], 'rb').read()
size = struct.unpack('<I', data[12:16])[0]
doc = json.loads(data[20:20 + size])
start = 20 + size + 8
blob = data[start:start + struct.unpack('<I', data[20 + size:24 + size])[0]]
for key in ('meshes', 'skins', 'materials', 'textures', 'images', 'samplers'):
    doc.pop(key, None)
for node in doc['nodes']:
    node.pop('mesh', None); node.pop('skin', None)
used = sorted({s[k] for a in doc['animations'] for s in a['samplers'] for k in ('input', 'output')})
accessor_map = {old: new for new, old in enumerate(used)}
doc['accessors'] = [doc['accessors'][i] for i in used]
for a in doc['animations']:
    for s in a['samplers']:
        s['input'], s['output'] = accessor_map[s['input']], accessor_map[s['output']]
views = sorted({a['bufferView'] for a in doc['accessors']})
view_map = {old: new for new, old in enumerate(views)}
for a in doc['accessors']:
    a['bufferView'] = view_map[a['bufferView']]
out = bytearray(); kept = []
for i in views:
    v = doc['bufferViews'][i]
    src = v.get('extensions', {}).get('EXT_meshopt_compression', v)
    while len(out) % 4: out.append(0)
    offset = src.get('byteOffset', 0); chunk = blob[offset:offset + src['byteLength']]
    src['byteOffset'] = len(out); out += chunk; kept.append(v)
doc['bufferViews'] = kept
while len(out) % 4: out.append(0)
doc['buffers'][0]['byteLength'] = len(out)
doc['extensionsUsed'] = [e for e in doc['extensionsUsed'] if 'meshopt' in e or 'quantization' in e]
doc['extensionsRequired'] = [e for e in doc.get('extensionsRequired', []) if e in doc['extensionsUsed']]
text = json.dumps(doc, separators=(',', ':')).encode()
text += b' ' * (-len(text) % 4)
with open(sys.argv[2], 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(text) + 8 + len(out)))
    f.write(struct.pack('<II', len(text), 0x4E4F534A) + text + struct.pack('<II', len(out), 0x004E4942) + out)
print(sys.argv[2], len(data), '->', 28 + len(text) + len(out))
