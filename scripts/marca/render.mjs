// Exporta os slides de um post do Instagram montado com o kit (app/auth/marca/).
//
// Uso (com o servidor de desenvolvimento ligado: `npm run dev`):
//   node scripts/marca/render.mjs <slug> [endereço]
//   node scripts/marca/render.mjs 2026-11-primeiro-carrossel
//   node scripts/marca/render.mjs 2026-11-primeiro-carrossel http://localhost:3111
//
// Saída: docs/marca/posts/<slug>/render/slide-N.jpg, no dobro do tamanho do post
// (2160 × 2700 no carrossel, 2160 × 3840 no story), como o guia de marca pede.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

// O Playwright não é dependência do projeto: usa o instalado na máquina (global), que o `import` não acha.
const { chromium } = createRequire(import.meta.url)("playwright");

const [slug, base = "http://localhost:3000"] = process.argv.slice(2);
if (!slug) {
  console.error("Diga qual post: node scripts/marca/render.mjs <slug>");
  process.exit(1);
}

const outDir = path.join("docs", "marca", "posts", slug, "render");
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 2000 }, deviceScaleFactor: 2 });
  // Movimento reduzido: as cartas com animação (raios, flutuantes) ficam paradas no quadro bonito.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const response = await page.goto(`${base}/auth/marca/${slug}`, { waitUntil: "networkidle" });
  if (!response || !response.ok()) throw new Error(`O endereço respondeu ${response?.status()}: o post existe e o servidor está ligado?`);
  // Esconde o botão de desenvolvimento do Next (o "N" fixo no canto de baixo), que saía fotografado nos slides.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.evaluate(() => document.fonts.ready);
  // Espera todas as imagens (fundos das cartas) terminarem de carregar.
  await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete));

  const slides = await page.locator("[data-slide]").all();
  if (slides.length === 0) throw new Error("Nenhum slide na página.");
  for (const [index, slide] of slides.entries()) {
    const file = path.join(outDir, `slide-${index + 1}.jpg`);
    await slide.screenshot({ path: file, type: "jpeg", quality: 92, animations: "disabled" });
    console.log(file);
  }
} finally {
  await browser.close();
}
