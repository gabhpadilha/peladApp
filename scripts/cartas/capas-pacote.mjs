// Exporta as capas de pacote do mês como WebP (a Loja mostra a imagem; o desenho em CSS falhava em algumas GPUs de Android).
//
// Uso (com o servidor de desenvolvimento ligado: `npm run dev`):
//   node scripts/cartas/capas-pacote.mjs 2026-12 [endereço]
//
// Saída: public/pacotes/<mês>-<faixa>.webp e as especiais (especial-lendario.webp, especial-mes.webp), 560 × 854, fundo
// transparente fora do serrilhado.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import sharp from "sharp";

// O Playwright não é dependência do projeto: usa o instalado na máquina (global), que o `import` não acha.
const { chromium } = createRequire(import.meta.url)("playwright");

const [month, base = "http://localhost:3000"] = process.argv.slice(2);
if (!/^\d{4}-\d{2}$/.test(month ?? "")) {
  console.error("Diga o mês: node scripts/cartas/capas-pacote.mjs AAAA-MM");
  process.exit(1);
}

const outDir = path.join("public", "pacotes");
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`${base}/auth/capas-pacote?mes=${month}`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "html, body { background: transparent !important; } nextjs-portal { display: none !important; }" });
  await page.evaluate(() => document.fonts.ready);
  for (const tier of ["A", "B", "C", "D", "especial-lendario", "especial-mes"]) {
    const png = await page.locator(`[data-tier="${tier}"]`).screenshot({ omitBackground: true });
    const file = path.join(outDir, tier.startsWith("especial-") ? `${tier}.webp` : `${month}-${tier}.webp`);
    await sharp(png).webp({ quality: 88, alphaQuality: 100 }).toFile(file);
    console.log(file);
  }
} finally {
  await browser.close();
}
