// Gramado do minigame no Three.js: um MeshStandardMaterial só, com as texturas de assets/gramado/.
// Cor, normal e rugosidade repetem a cada 1,5 m; faixas de corte a cada 11 m (5,5 clara + 5,5 escura);
// o desgaste cobre 20 x 20 m a partir da linha do gol (x -10..10, z 0..20). As posições usam o mundo do jogo
// (linha do gol em z = 0, batedor em z > 0), então o plano pode ter qualquer tamanho.
export function materialGramado(THREE, { base = './assets/gramado/', lado = 64, aniso = 8 } = {}) {
  const tl = new THREE.TextureLoader();
  const tex = (arq, cor, rep) => {
    const t = tl.load(base + arq);
    t.anisotropy = aniso; t.wrapS = t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    if (cor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const map = tex('grama-cor.webp', true, true), normalMap = tex('grama-normal.webp', false, true), roughnessMap = tex('grama-rugosidade.webp', false, true);
  for (const t of [map, normalMap, roughnessMap]) t.repeat.set(lado / 1.5, lado / 1.5);
  const m = new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, normalScale: new THREE.Vector2(0.8, 0.8), metalness: 0 });
  const faixas = { value: tex('faixas-corte.webp', true, true) }, desgaste = { value: tex('desgaste.webp', true, false) };
  m.onBeforeCompile = s => {
    s.uniforms.uFaixas = faixas; s.uniforms.uDesgaste = desgaste;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCampo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCampo = (modelMatrix * vec4(position, 1.0)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vCampo;\nuniform sampler2D uFaixas, uDesgaste;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float folha = diffuseColor.g;                                  // folha clara = alta
        // de longe o desenho de 1,5 m viraria um quadriculado: mistura com a mesma grama 4,7x maior
        vec3 longe = texture2D(map, vMapUv / 4.7).rgb;
        diffuseColor.rgb = mix(diffuseColor.rgb, longe, smoothstep(6.0, 22.0, vViewPosition.z) * 0.5);
        diffuseColor.rgb *= texture2D(uFaixas, vCampo / 11.0).rgb;     // faixas de corte: multiplica
        vec2 ud = vec2((vCampo.x + 10.0) / 20.0, 1.0 - vCampo.y / 20.0);
        vec4 terra = texture2D(uDesgaste, ud);
        terra.a *= step(0.0, ud.x) * step(ud.x, 1.0) * step(0.0, ud.y) * step(ud.y, 1.0);
        terra.rgb *= 0.25 + 0.75 * min(folha / 0.097, 2.2);            // a terra ganha o desenho das folhas
        diffuseColor.rgb = mix(diffuseColor.rgb, terra.rgb, clamp((terra.a - folha * 0.5) * 1.35, 0.0, 1.0));`);
  };
  return m;
}
