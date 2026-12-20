# Protótipo do minigame de chute

Página solta, fora do app (nada do Cancha Club usa isto ainda). Serve para testar no celular a física da bola, o goleiro e a rede antes de decidir se o minigame entra no app.

- `index.html`: o protótipo inteiro (Three.js r170, sem build).
- `IDEIAS.md`: ideias do dono do app para as próximas versões.
- Para abrir aqui, coloque ao lado o `three.module.min.js` (de `node_modules/three/build/`, versão 0.170.0) e sirva a pasta: `npx serve docs/prototipos/minigame-chute`. O arquivo do Three.js não vai para o Git. Copie também, do pacote `three@0.170.0` (`examples/jsm/`), para a pasta `addons/` (fora do Git): `loaders/GLTFLoader.js`, `utils/SkeletonUtils.js`, `utils/BufferGeometryUtils.js` e `libs/meshopt_decoder.module.js`; e, para o brilho, `postprocessing/` (`EffectComposer.js`, `RenderPass.js`, `UnrealBloomPass.js`, `OutputPass.js`, `ShaderPass.js`, `Pass.js`, `MaskPass.js`) e `shaders/` (`CopyShader.js`, `LuminosityHighPassShader.js`, `OutputShader.js`). Ajustes ao vivo: abra com `?debug=1`. O personagem e os movimentos do Mixamo ficam em `mixamo/jogador.glb` (no Git); sem ele, o jogo volta para os bonecos de cápsulas.
