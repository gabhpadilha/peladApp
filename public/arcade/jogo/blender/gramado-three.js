// Gramado do minigame no Three.js: um MeshStandardMaterial só, com as texturas de assets/gramado/.
// Cor, normal e rugosidade repetem a cada 1,5 m; faixas de corte a cada 11 m (5,5 clara + 5,5 escura);
// o desgaste cobre 20 x 20 m a partir da linha do gol (x -10..10, z 0..20). As posições usam o mundo do jogo
// (linha do gol em z = 0, batedor em z > 0), então o plano pode ter qualquer tamanho.
// gramaFios(): camadas finas por cima do chão perto da câmera, que desenham os fios de grama em pé (volume de verdade).
const cache = new Map();
function texturas(THREE, base, aniso) {
  const k = base + '|' + aniso;
  if (cache.has(k)) return cache.get(k);
  const tl = new THREE.TextureLoader();
  const tex = (arq, cor, rep) => {
    const t = tl.load(base + arq);
    t.anisotropy = aniso; t.wrapS = t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    if (cor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const r = {
    map: tex('grama-cor.webp', true, true), normalMap: tex('grama-normal.webp', false, true), roughnessMap: tex('grama-rugosidade.webp', false, true),
    faixas: tex('faixas-corte.webp', true, true), desgaste: tex('desgaste.webp', true, false),
  };
  cache.set(k, r);
  return r;
}

function criar(THREE, { base, lado, aniso, fios = null, bola = null }) {
  const T = texturas(THREE, base, aniso);
  const [map, normalMap, roughnessMap] = [T.map, T.normalMap, T.roughnessMap];
  for (const t of [map, normalMap, roughnessMap]) t.repeat.set(lado / 1.5, lado / 1.5);
  // grama não brilha como piso: o reflexo das luzes de trás do gol deixava o campo cinza-azulado e chapado
  const m = fios ? new THREE.MeshLambertMaterial({ map }) // fios: luz simples (são muitas camadas)
    : new THREE.MeshPhysicalMaterial({ map, normalMap, roughnessMap, normalScale: new THREE.Vector2(1.1, 1.1), metalness: 0, specularIntensity: 0.22, roughness: 1 });
  const U = { uFaixas: { value: T.faixas }, uDesgaste: { value: T.desgaste }, uLinhas: { value: fios?.linhas ?? null }, uLinhasCor: { value: new THREE.Color(fios?.linhasCor ?? 0xb9beb5) },
    uTempo: fios?.tempo ?? { value: 0 }, uBola: bola ?? { value: new THREE.Vector4(0, 10, 0, 0) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCampo;' + (fios ? '\nattribute float aCamada;\nvarying float vCamada;' : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCampo = (modelMatrix * vec4(position, 1.0)).xz;' + (fios ? '\nvCamada = aCamada;' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vCampo;
      uniform sampler2D uFaixas, uDesgaste;
      uniform vec4 uBola; uniform vec3 uLinhasCor;` + (fios ? `
      varying float vCamada;
      uniform sampler2D uLinhas; uniform float uTempo;
      vec2 hash22(vec2 p) { vec3 a = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); a += dot(a, a.yzx + 33.33); return fract((a.xx + a.yz) * a.zy); }` : ''))
      .replace('#include <map_fragment>', (fios
        // os fios leem a cor pela posição no mundo, igual ao chão: o pedaço que segue a câmera não escorrega
        ? `vec2 uvC = vec2((vCampo.x + ${(fios.lado / 2).toFixed(1)}) / 1.5, (${(fios.z0 + fios.lado).toFixed(1)} - vCampo.y) / 1.5);
        diffuseColor *= texture2D(map, uvC);
        #define vMapUv uvC`
        : '#include <map_fragment>') + `
        float folha = diffuseColor.g;                                  // folha clara = alta
        // de longe o desenho de 1,5 m viraria um quadriculado: mistura com a mesma grama 4,7x maior
        vec3 longe = texture2D(map, vMapUv / 4.7).rgb;
        diffuseColor.rgb = mix(diffuseColor.rgb, longe, smoothstep(6.0, 22.0, vViewPosition.z) * 0.5);
        diffuseColor.rgb *= texture2D(uFaixas, vCampo / 11.0).rgb;     // faixas de corte: multiplica
        vec2 ud = vec2((vCampo.x + 10.0) / 20.0, 1.0 - vCampo.y / 20.0);
        vec4 terra = texture2D(uDesgaste, ud);
        terra.a *= step(0.0, ud.x) * step(ud.x, 1.0) * step(0.0, ud.y) * step(ud.y, 1.0);
        terra.rgb *= 0.25 + 0.75 * min(folha / 0.097, 2.2);            // a terra ganha o desenho das folhas
        diffuseColor.rgb = mix(diffuseColor.rgb, terra.rgb, clamp((terra.a - folha * 0.5) * 1.35, 0.0, 1.0));
        // marca do pênalti: disco de 22 cm na tinta das linhas, nítido
        diffuseColor.rgb = mix(diffuseColor.rgb, uLinhasCor * 0.9, 1.0 - smoothstep(0.105, 0.115, length(vCampo - vec2(0.0, 11.0))));
        // sombra de contato: a grama embaixo e em volta da bola escurece (some quando a bola sobe); nos fios vai no fim, depois da tinta das linhas
        float dBola = length(vCampo - uBola.xz);
        float contato = uBola.w * clamp(1.0 - uBola.y / 0.6, 0.0, 1.0);
        float sombraBola = max(0.06, 1.0 - contato * (0.88 * (1.0 - smoothstep(0.05, 0.2, dBola)) + 0.22 * (1.0 - smoothstep(0.1, 0.45, dBola))));` + (fios ? '' : `
        diffuseColor.rgb *= sombraBola;`) + (fios ? `
        // fios de grama: cada célula de ~1,6 cm tem um fio que afina até a ponta e balança um pouco
        float hc = vCamada;
        // some quando o fio fica menor que ~2 pixels na tela (longe ou de lado): evita serrilhado e a "cerca" escura
        float pxCel = length(fwidth(vCampo)) / 0.016;
        float perto = (1.0 - smoothstep(0.55, 1.2, pxCel)) * (1.0 - smoothstep(${fios.ate.toFixed(1)} * 0.6, ${fios.ate.toFixed(1)}, vViewPosition.z));
        vec2 q = vCampo / 0.016; vec2 cel = floor(q); vec2 r = hash22(cel), r2 = hash22(cel + 17.0);
        vec2 vento = vec2(sin(uTempo * 1.3 + cel.x * 0.07), cos(uTempo * 1.1 + cel.y * 0.05)) * 0.12;
        vec2 ponta = (r2 - 0.5) * 0.7 + vento;                          // fio inclinado
        float alto = (0.45 + 0.55 * r.x) * (1.0 - terra.a * 0.8) * (0.75 + 0.5 * folha / 0.12);
        float d = length(fract(q) - (0.2 + 0.6 * r) - ponta * hc * hc);
        if (hc > alto * perto || d > 0.48 * (1.0 - hc / max(alto, 0.01))) discard;
        // linhas pintadas: os fios em cima da linha ficam brancos
        vec2 uvl = vec2((vCampo.x + ${(fios.lado / 2).toFixed(1)}) / ${fios.lado.toFixed(1)}, 1.0 - (vCampo.y - ${fios.z0.toFixed(1)}) / ${fios.lado.toFixed(1)});
        float lin = texture2D(uLinhas, uvl).a;
        diffuseColor.rgb = mix(diffuseColor.rgb, uLinhasCor * 0.9, smoothstep(0.25, 0.6, lin));
        diffuseColor.rgb *= mix(1.0, mix(0.55, 1.15, hc / max(alto, 0.01)) * (0.9 + 0.2 * r2.y), perto); // pé do fio na sombra, ponta clara
        diffuseColor.rgb *= sombraBola;` : ''));
  };
  return m;
}

export function materialGramado(THREE, { base = './assets/gramado/', lado = 64, aniso = 8, bola = null } = {}) {
  return criar(THREE, { base, lado, aniso, bola });
}

// camadas: quantas fatias (mais = fio mais liso); altura do fio em metros; tamanho do pedaço que segue a câmera;
// ate: até quantos metros da câmera desenha os fios; linhas: a textura das linhas do campo (lado e z0 do plano delas)
export function gramaFios(THREE, { base = './assets/gramado/', lado = 64, aniso = 8, camadas = 12, altura = 0.028, tam = 36, ate = 16, linhas, linhasLado = 64, linhasZ0 = -10, linhasCor, bola = null } = {}) {
  const tempo = { value: 0 };
  const m = criar(THREE, { base, lado, aniso, fios: { linhas, linhasCor, lado: linhasLado, z0: linhasZ0, ate, tempo }, bola });
  m.alphaToCoverage = false;
  const g1 = new THREE.PlaneGeometry(tam, tam, 1, 1).rotateX(-Math.PI / 2);
  const n = g1.attributes.position.count, pos = [], uv = [], nor = [], cam = [], idx = [];
  for (let c = 1; c <= camadas; c++) {
    const h = c / camadas, o = pos.length / 3;
    for (let i = 0; i < n; i++) {
      pos.push(g1.attributes.position.getX(i), h * altura, g1.attributes.position.getZ(i));
      uv.push(g1.attributes.uv.getX(i), g1.attributes.uv.getY(i)); nor.push(0, 1, 0); cam.push(h);
    }
    for (let i = 0; i < g1.index.count; i++) idx.push(o + g1.index.getX(i));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aCamada', new THREE.Float32BufferAttribute(cam, 1));
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, m);
  mesh.receiveShadow = true; mesh.frustumCulled = false;
  mesh.userData.seguir = (camera, dt) => {
    tempo.value += dt;
    const dir = camera.getWorldDirection(new THREE.Vector3());
    const cx = camera.position.x + dir.x * tam * 0.35, cz = camera.position.z + dir.z * tam * 0.35;
    mesh.position.set(cx, 0, cz);
  };
  return mesh;
}
