// T2: põe os 5 chutes (bruto/batedor-clipes.json, do batedor.py) no mesmo personagem do mixamo/jogador.glb.
// Uso: GLTF=<pasta node_modules com @gltf-transform> node batedor-glb.mjs
import { createRequire } from 'module'; import { pathToFileURL } from 'url'; import fs from 'fs'; import path from 'path';
const aqui = import.meta.dirname, req = createRequire(path.join(process.env.GLTF, 'x.js')), imp = m => import(pathToFileURL(req.resolve(m)));
const { NodeIO } = await imp('@gltf-transform/core'), { ALL_EXTENSIONS } = await imp('@gltf-transform/extensions'), F = await imp('@gltf-transform/functions'), { MeshoptDecoder, MeshoptEncoder } = await imp('meshoptimizer');
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(path.join(aqui, '../mixamo/jogador.glb')), raiz = doc.getRoot(), clipes = JSON.parse(fs.readFileSync(path.join(aqui, 'bruto/batedor-clipes.json')));
// o quadril é o osso raiz: no glb ele vive em Y para cima (gira -90 graus em X); os outros ossos são relativos ao pai e não mudam
const rq = Math.SQRT1_2, hipQ = ([x, y, z, w]) => [rq * (x - w), rq * (y + z), rq * (z - y), rq * (w + x)], hipT = ([x, y, z]) => [x, z, -y];
for (const c of Object.values(clipes)) { const h = Object.keys(c.ossos).find(o => o.endsWith('Hips')); c.ossos[h] = c.ossos[h].map(hipQ); c.quadril = c.quadril.map(hipT); }
const nos = Object.fromEntries(raiz.listNodes().map(n => [n.getName(), n])), buf = raiz.listBuffers()[0];
// confere a convenção: o "kick" original lido pelo Blender tem que dar as mesmas rotações que já estão no jogador.glb
{ const k = raiz.listAnimations().find(a => a.getName() === 'kick'), o = clipes._kick_original; let pior = 0, quem = '', hp = 0;
  for (const c of k.listChannels()) { const n = c.getTargetNode().getName(), s = c.getSampler(), v = s.getOutput(), t = s.getInput().getArray();
    for (const i of [0, Math.floor(t.length / 2), t.length - 1]) { const f = Math.round(t[i] * 30); const e = v.getElement(i, []);
      if (c.getTargetPath() === 'rotation' && o.ossos[n]?.[f - Math.round(t[0] * 30)]) { const q = o.ossos[n][f - Math.round(t[0] * 30)], g = 2 * Math.acos(Math.min(1, Math.abs(q.reduce((a, x, j) => a + x * e[j], 0)))) * 57.3; if (g > pior) { pior = g; quem = n; } }
      if (c.getTargetPath() === 'translation' && n.endsWith('Hips')) hp = Math.max(hp, Math.hypot(...o.quadril[f - Math.round(t[0] * 30)].map((x, j) => x - e[j]))); } }
  console.log('conferencia com o kick original: pior rotacao', pior.toFixed(2), 'graus', quem, '| quadril', hp.toFixed(3), 'cm'); }
// e o primeiro quadro de cada chute tem que ser a pose parada do idle que já está no arquivo
{ const k = raiz.listAnimations().find(a => a.getName() === 'idle'); for (const [nome, o] of Object.entries(clipes)) if (nome[0] !== '_') { let pior = 0, quem = ''; for (const c of k.listChannels()) { const n = c.getTargetNode().getName(); if (c.getTargetPath() !== 'rotation' || n.endsWith('Hips') || !o.ossos[n]) continue; const e = c.getSampler().getOutput().getElement(0, []), g = 2 * Math.acos(Math.min(1, Math.abs(o.ossos[n][0].reduce((a, x, j) => a + x * e[j], 0)))) * 57.3; if (g > pior) { pior = g; quem = n; } } console.log(nome, 'começa a', pior.toFixed(1), 'graus do idle', quem); } }
for (const a of raiz.listAnimations()) if (a.getName() !== 'idle') { for (const s of a.listSamplers()) s.dispose(); a.dispose(); }
for (const [nome, c] of Object.entries(clipes)) { if (nome[0] === '_') continue;
  const a = doc.createAnimation(nome), t = doc.createAccessor().setType('SCALAR').setArray(new Float32Array(c.n).map((_, i) => i / 30)).setBuffer(buf);
  const canal = (no, p, tipo, v) => { const s = doc.createAnimationSampler().setInput(t).setOutput(doc.createAccessor().setType(tipo).setArray(new Float32Array(v.flat())).setBuffer(buf)).setInterpolation('LINEAR'); a.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(no).setTargetPath(p).setSampler(s)); };
  for (const [o, q] of Object.entries(c.ossos)) { if (!nos[o]) { console.log('sem no', o); continue; } for (let i = 1; i < q.length; i++) if (q[i].reduce((s, x, j) => s + x * q[i - 1][j], 0) < 0) q[i] = q[i].map(x => -x); canal(nos[o], 'rotation', 'VEC4', q); }
  canal(nos[Object.keys(c.ossos).find(o => o.endsWith('Hips'))], 'translation', 'VEC3', c.quadril); }
await doc.transform(F.resample({ tolerance: 1e-4 }), F.prune({ keepLeaves: true }), F.dedup());
for (const e of raiz.listExtensionsUsed()) if (e.extensionName === 'EXT_meshopt_compression') e.setEncoderOptions({ method: 'filter' });
const sai = path.join(aqui, '../assets/batedor.glb'); await io.write(sai, doc);
console.log(raiz.listAnimations().map(a => a.getName()).join(' '), (fs.statSync(sai).size / 1024).toFixed(0), 'KB');
