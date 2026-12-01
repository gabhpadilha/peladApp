// Cenário do Natal (dezembro de 2026) na mesa tática (pedido do dono do app em 2026-12-01: "Natal na mesa").
// Mesma composição das mesas do Halloween e do Toró: os enfeites ficam nos cantos e nas bordas, onde o 1-2-1
// não põe carta, e o meio fica escuro para as cartas e os selos lerem bem; sem linhas (cada campo desenha as suas).
// Gramado verde-pinheiro escuro com listras leves; neve acumulada nas bordas e montinhos nos cantos; cordão de
// pisca-pisca (lâmpadas vermelhas, douradas e verdes com halo) em cima e embaixo; bolas de Natal penduradas nos
// cantos de cima; flocos de neve caindo de leve, mais nas bordas. SVG assado em WebP (sem `filter` no app).
// Gera public/mesa/natal.webp (800 × 1480).
// Uso: node docs/superpowers/specs/2026-10-28-cartas-assets/prototipos/mesa-natal.cjs
const path = require("node:path");
const sharp = require("sharp");

const W = 800;
const H = 1480;
const OUT = path.join(__dirname, "../../../../../public/mesa/natal.webp");

let seed = 25;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const f = (v, d = 1) => Number(v).toFixed(d);

// Listras do gramado.
const stripes = Array.from({ length: 14 }, (_, i) => `<rect y="${f((H / 14) * i)}" width="${W}" height="${f(H / 14)}" fill="${i % 2 ? "#0f2a1c" : "#0c2318"}"/>`).join("");

// Neve acumulada: uma faixa ondulada em cada borda (mais alta nos cantos).
function snowEdge(side) {
  const pts = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const corner = Math.pow(Math.abs(t - 0.5) * 2, 3); // sobe perto dos cantos
    const base = side === "bottom" ? 26 : 6;
    const d = base + corner * (side === "bottom" ? 70 : 30) + rnd() * (side === "bottom" ? 14 : 6);
    if (side === "top") pts.push([t * W, d]);
    if (side === "bottom") pts.push([t * W, H - d]);
    if (side === "left") pts.push([d * 0.75, t * H]);
    if (side === "right") pts.push([W - d * 0.75, t * H]);
  }
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${f(x)},${f(y)}`).join("");
  if (side === "top") return `${line}L${W},0L0,0Z`;
  if (side === "bottom") return `${line}L${W},${H}L0,${H}Z`;
  if (side === "left") return `${line}L0,${H}L0,0Z`;
  return `${line}L${W},${H}L${W},0Z`;
}
// Montinhos só nos cantos de baixo (a neve assenta embaixo); em cima e nas laterais, só geada.
const mounds = [[0, H, 190, 150], [W, H, 190, 150], [150, H, 120, 60], [W - 150, H, 120, 60]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${f(rx + rnd() * 20)}" ry="${f(ry + rnd() * 15)}" fill="url(#snow)"/>`).join("");

// Cordão de pisca-pisca: curva pendente com lâmpadas e halo.
const COLORS = ["#ff4d4d", "#ffd166", "#6ee7a0", "#ff4d4d", "#ffd166"];
function lightString(y0, sag, flip) {
  const pts = [];
  const n = 13;
  let wire = "";
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = 30 + t * (W - 60);
    const y = y0 + (flip ? -1 : 1) * Math.sin(t * Math.PI) * sag + Math.sin(t * Math.PI * 4) * 6;
    pts.push([x, y]);
    wire += `${i ? "L" : "M"}${f(x)},${f(y)}`;
  }
  const bulbs = pts.slice(1, -1).map(([x, y], i) => {
    const c = COLORS[i % COLORS.length];
    const dy = flip ? -15 : 15;
    return `<circle cx="${f(x)}" cy="${f(y + dy)}" r="30" fill="${c}" opacity=".3" filter="url(#glow)"/>
      <rect x="${f(x - 3.5)}" y="${f(y + (flip ? -5 : 0))}" width="7" height="6" rx="1.5" fill="#2b2b2b"/>
      <ellipse cx="${f(x)}" cy="${f(y + dy)}" rx="9" ry="12.5" fill="${c}"/>
      <ellipse cx="${f(x - 2)}" cy="${f(y + dy - 3)}" rx="2" ry="3" fill="#fff" opacity=".75"/>`;
  }).join("");
  return `<path d="${wire}" fill="none" stroke="#17221b" stroke-width="2.4"/>${bulbs}`;
}

// Bolas de Natal penduradas nos cantos de cima.
function ornament(x, len, r, color) {
  const y = len + r;
  return `<line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#c9a85c" stroke-width="1.6" opacity=".8"/>
    <rect x="${f(x - 5)}" y="${f(len - 2)}" width="10" height="7" rx="1.5" fill="#c9a85c"/>
    <circle cx="${x}" cy="${f(y)}" r="${r}" fill="url(#ball-${color})"/>
    <ellipse cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.38)}" rx="${f(r * 0.22)}" ry="${f(r * 0.32)}" fill="#fff" opacity=".55"/>`;
}

// Flocos: mais densos nas bordas, raros no meio.
const flakes = [];
for (let i = 0; i < 260; i++) {
  const x = rnd() * W, y = rnd() * H;
  const edge = Math.min(x, W - x, y * 0.55, (H - y) * 0.55) / 200;
  if (rnd() < Math.min(0.9, edge)) continue;
  flakes.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1 + rnd() * 2.6)}" fill="#fff" opacity="${f(0.35 + rnd() * 0.5, 2)}"/>`);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <radialGradient id="center" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
  <linearGradient id="snowEdge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f8fb"/><stop offset="1" stop-color="#c8d6df"/></linearGradient>
  <radialGradient id="snow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f6fafc"/><stop offset=".7" stop-color="#dfe8ee"/><stop offset="1" stop-color="#dfe8ee" stop-opacity="0"/></radialGradient>
  <radialGradient id="ball-red" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#ff8080"/><stop offset=".55" stop-color="#c41e2a"/><stop offset="1" stop-color="#5c0a10"/></radialGradient>
  <radialGradient id="ball-gold" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#fff1b8"/><stop offset=".55" stop-color="#d4a437"/><stop offset="1" stop-color="#6b4c10"/></radialGradient>
  <radialGradient id="ball-green" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#9ef0bd"/><stop offset=".55" stop-color="#1f8a4c"/><stop offset="1" stop-color="#0b3a1f"/></radialGradient>
  <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="1.6"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.8  0 0 0 0 0.7  0.6 0 0 0 -0.25"/>
  </filter>
</defs>
${stripes}
<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".08"/>
<rect width="${W}" height="${H}" fill="url(#center)"/>
<g filter="url(#soft)">
  <path d="${snowEdge("left")}" fill="url(#snowEdge)" opacity=".28"/>
  <path d="${snowEdge("right")}" fill="url(#snowEdge)" opacity=".28"/>
  <path d="${snowEdge("top")}" fill="url(#snowEdge)" opacity=".35"/>
  <path d="${snowEdge("bottom")}" fill="url(#snowEdge)" opacity=".95"/>
  ${mounds}
</g>
${lightString(70, 40, false)}
${lightString(H - 150, 36, true)}
${ornament(60, 95, 34, "red")}${ornament(125, 52, 24, "gold")}${ornament(180, 120, 20, "green")}${ornament(W - 60, 95, 34, "green")}${ornament(W - 125, 52, 24, "red")}${ornament(W - 180, 120, 20, "gold")}
${flakes.join("")}
<rect width="${W}" height="${H}" fill="url(#vig)"/>
</svg>`;

sharp(Buffer.from(svg)).webp({ quality: 86 }).toFile(OUT).then(() => console.log(OUT));
