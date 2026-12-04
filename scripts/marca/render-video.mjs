// Exporta um vídeo montado com o kit (app/auth/marca/_videos/), quadro a quadro.
//
// Uso (com o servidor de desenvolvimento ligado: `npm run dev`):
//   node scripts/marca/render-video.mjs <slug>                 vídeo inteiro (30 fps, 1080 × 1920) e a versão do site (720 × 1280)
//   node scripts/marca/render-video.mjs <slug> --stills 2,15,30  só os quadros desses segundos (prévia), em JPG
//   --base http://localhost:3111                              se o servidor não estiver na 3000
//
// Como funciona: todas as animações da página (Web Animations e CSS) são pausadas e, a cada quadro, postas no tempo exato
// (`currentTime`). Assim o vídeo sai liso mesmo numa máquina lenta (gravar a tela em tempo real saiu travado em novembro).
//
// Saída: docs/marca/videos/<slug>/ (o vídeo cheio e os stills) e, com --site, public/patch-notes/AAAA-MM.mp4 e a capa.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

// O Playwright não é dependência do projeto: usa o instalado na máquina (global), que o `import` não acha.
const { chromium } = createRequire(import.meta.url)("playwright");

const args = process.argv.slice(2);
const slug = args.find((arg) => !arg.startsWith("--") && !/^[\d.,]+$/.test(arg) && !arg.startsWith("http"));
const option = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? null : args[index + 1];
};
const base = option("--base") ?? "http://localhost:3000";
const stills = option("--stills");
const fps = Number(option("--fps") ?? 30);
if (!slug) {
  console.error("Diga qual vídeo: node scripts/marca/render-video.mjs <slug>");
  process.exit(1);
}

const outDir = path.join("docs", "marca", "videos", slug);
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const response = await page.goto(`${base}/auth/marca/video/${slug}`, { waitUntil: "networkidle" });
  if (!response || !response.ok()) throw new Error(`O endereço respondeu ${response?.status()}: o vídeo existe e o servidor está ligado?`);
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete));
  // Vídeos dentro da página (não há hoje) não seguiriam o relógio: avisa.
  const hasVideos = await page.evaluate(() => document.querySelectorAll("video").length > 0);
  if (hasVideos) console.warn("Atenção: há <video> na página; ele não segue o relógio do exportador.");

  const stage = page.locator("[data-video-stage]");
  const duration = Number(await stage.getAttribute("data-duration"));

  /** Pausa tudo e põe no segundo `t`. */
  async function seek(t) {
    await page.evaluate((ms) => {
      for (const animation of document.getAnimations()) {
        animation.pause();
        animation.currentTime = ms;
      }
    }, t * 1000);
  }

  if (stills) {
    for (const t of stills.split(",").map(Number)) {
      await seek(t);
      const file = path.join(outDir, `still-${String(t).replace(".", "_")}s.jpg`);
      await stage.screenshot({ path: file, type: "jpeg", quality: 90 });
      console.log(file);
    }
  } else {
    const full = path.join(outDir, `${slug}.mp4`);
    // Os quadros vão direto para o ffmpeg (JPEG pela entrada padrão), sem encher o disco.
    const ffmpeg = spawn(
      "ffmpeg",
      ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-movflags", "+faststart", full],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    const total = Math.round(duration * fps);
    for (let frame = 0; frame < total; frame += 1) {
      await seek(frame / fps);
      const buffer = await stage.screenshot({ type: "jpeg", quality: 95 });
      if (!ffmpeg.stdin.write(buffer)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
      if (frame % fps === 0) process.stdout.write(`\r${Math.round(frame / fps)}s / ${duration}s`);
    }
    ffmpeg.stdin.end();
    await new Promise((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg saiu com ${code}`)))));
    console.log(`\n${full}`);
    await writeFile(path.join(outDir, "README.md"), `# ${slug}\n\nExportado com \`node scripts/marca/render-video.mjs ${slug}\` (${fps} fps, 1080 × 1920).\n`, { flag: "wx" }).catch(() => undefined);
  }
} finally {
  await browser.close();
}
