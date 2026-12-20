import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Scripts de skills de agentes (não são código do app).
    ".agents/**",
    ".claude/**",
    // WASM do MediaPipe copiado do node_modules (código gerado de terceiros).
    "public/mediapipe/**",
    // Cancha Arcade: jogo em Three.js puro (sem build) e a cópia do Three.js do node_modules; testado à parte (setor-minigame).
    "public/arcade/jogo/**",
    // Protótipos de referência dos documentos de design (não são código do app).
    "docs/**",
  ]),
]);

export default eslintConfig;
