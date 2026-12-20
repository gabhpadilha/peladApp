import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Upload da foto da carta (recorte PNG + original): o padrão de 1MB das Server Actions é pouco.
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
  // Recorte de reserva no servidor (lib/person-matte.ts): binário nativo, fica fora do bundle.
  serverExternalPackages: ["onnxruntime-node"],
  // O modelo é lido do disco em tempo de execução e o binding nativo carrega a
  // libonnxruntime.so ao lado dele: o rastreio não enxerga nenhum dos dois sozinho.
  // A foto é trocada em /eu (cada um) e em /elenco (o Administrador): as duas levam o modelo.
  outputFileTracingIncludes: {
    "/elenco": [
      "./models/modnet-portrait-q.onnx",
      "./node_modules/onnxruntime-node/bin/napi-v6/linux/x64/libonnxruntime.so.1",
    ],
    "/eu": [
      "./models/modnet-portrait-q.onnx",
      "./node_modules/onnxruntime-node/bin/napi-v6/linux/x64/libonnxruntime.so.1",
    ],
  },
  // A Vercel roda em Linux x64: corta os binários das outras plataformas (~250MB).
  outputFileTracingExcludes: {
    "/*": [
      "./node_modules/onnxruntime-node/bin/napi-v6/darwin/**/*",
      "./node_modules/onnxruntime-node/bin/napi-v6/win32/**/*",
      "./node_modules/onnxruntime-node/bin/napi-v6/linux/arm64/**/*",
    ],
  },
  // Fotos das cartas no Supabase Storage (bucket público player-photos).
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/player-photos/**" },
    ],
  },
  // Service worker do PWA: sem cache, para a versão nova chegar logo a quem instalou.
  async headers() {
    // Cabeçalhos de segurança de todas as rotas (auditoria de 2026-11-12). A câmera fica liberada ("Tirar foto" em Eu).
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "geolocation=(), microphone=(), payment=(), usb=(), interest-cohort=()" },
      // CSP só com o que não mexe em script, estilo nem imagem (revisão de 2026-12-12): ninguém embute o app,
      // nem troca a base dos links, nem carrega plugin, e formulário só envia para o próprio site.
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
    ];
    // CSP completo só em modo de teste (Report-Only): não bloqueia nada, só manda aviso para /auth/csp-report (log da Vercel).
    // Sem nonce de propósito: nonce obriga render dinâmico e é incompatível com o Partial Prerendering (guia de CSP do Next).
    // 'wasm-unsafe-eval' e blob: são do recorte de foto no aparelho (MediaPipe); supabase.co são as fotos das cartas.
    if (process.env.NODE_ENV === "production") {
      securityHeaders.push({
        key: "Content-Security-Policy-Report-Only",
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob: https://*.supabase.co",
          "font-src 'self' data:",
          "connect-src 'self' https://*.supabase.co",
          "media-src 'self' blob:",
          "worker-src 'self' blob:",
          "manifest-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
          "frame-ancestors 'none'",
          "report-uri /auth/csp-report",
        ].join("; "),
      });
    }
    // Imagens, vídeo e modelos estáticos de public/: a Vercel manda `max-age=0, must-revalidate` e cada arquivo era conferido a cada visita.
    // 1 dia fresco + 7 dias servindo o antigo enquanto atualiza (arte trocada com o mesmo nome aparece em até 1 dia).
    const staticCache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
    return [
      { source: "/:path*", headers: securityHeaders },
      ...["/cartas", "/mesa", "/rarity", "/icons", "/patch-notes", "/mediapipe", "/revelacao"].map((base) => ({ source: `${base}/:path*`, headers: staticCache })),
      // Cancha Arcade: o jogo (Three.js puro em public/arcade/jogo) abre num iframe da própria página /arcade/jogar. Só esta pasta
      // aceita ser embutida, e só pelo próprio site (o resto continua com frame-ancestors 'none'); o último cabeçalho vence.
      {
        source: "/arcade/jogo/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Content-Security-Policy-Report-Only", value: "frame-ancestors 'self'; report-uri /auth/csp-report" }]
            : []),
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // /pelada virou duas páginas: Rodadas (principal) e Elenco.
      { source: "/pelada", destination: "/rodadas", permanent: false },
      // Troca de senha deixou de ser obrigatória; agora fica em Eu → "Sua senha".
      { source: "/trocar-senha", destination: "/eu", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
