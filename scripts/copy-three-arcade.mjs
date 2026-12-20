// Copia o Three.js (e os addons que o Cancha Arcade usa) para public/arcade/jogo/, onde o jogo roda sem build.
// Roda no postinstall; a pasta de destino fica fora do git (como o WASM do MediaPipe).
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const three = join(root, "node_modules", "three");
const target = join(root, "public", "arcade", "jogo");

const ADDONS = [
  "loaders/GLTFLoader.js",
  "utils/SkeletonUtils.js",
  "utils/BufferGeometryUtils.js",
  "libs/meshopt_decoder.module.js",
  "postprocessing/EffectComposer.js",
  "postprocessing/RenderPass.js",
  "postprocessing/UnrealBloomPass.js",
  "postprocessing/OutputPass.js",
  "postprocessing/ShaderPass.js",
  "postprocessing/Pass.js",
  "postprocessing/MaskPass.js",
  "shaders/CopyShader.js",
  "shaders/LuminosityHighPassShader.js",
  "shaders/OutputShader.js",
];

if (!existsSync(three)) {
  console.warn("copy-three-arcade: three não instalado, nada a copiar.");
  process.exit(0);
}
mkdirSync(target, { recursive: true });
copyFileSync(join(three, "build", "three.module.min.js"), join(target, "three.module.min.js"));
for (const file of ADDONS) {
  const to = join(target, "addons", file);
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(join(three, "examples", "jsm", file), to);
}
console.log(`copy-three-arcade: three.module.min.js e ${ADDONS.length} addons em public/arcade/jogo`);
