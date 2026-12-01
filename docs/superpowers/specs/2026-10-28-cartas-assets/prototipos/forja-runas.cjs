// Comuns e raras do conjunto de dezembro de 2026 (evento Destino; 2026-12-01): o dono pediu para eu fazer
// por aqui, "designs mais genéricos só para encher os pacotes", trocando só a cor para ter várias.
// Clima do evento: ferro, runas de um alfabeto inventado e luz de esmeralda (só alusões, nada de obra existente).
//
// COMUM (regra: borda simples, que o app desenha como tubo de neon, e fundo de textura leve):
//   fundo de ferro escovado com runas gravadas bem apagadas, um brilho na cor no alto e poucas faíscas.
//   `skin-forja.webp` (verde-esmeralda) e o mesmo desenho girado: Geada (azul-gelo), Brasa (vermelho), Ferro (cinza), Bronze (dourado) e Sombra (roxo). 600 x 860.
// RARA (regra: borda trabalhada de leve e fundo com pattern próprio, 2 peças):
//   fundo = pedra escura com fileiras de runas acesas (o pattern), aurora leve no alto e névoa;
//   moldura = ferro escovado de ~3% da carta com fio claro por dentro, suportes de canto com uma runa em relevo
//   e um losango com runa no meio de baixo. `premium-runas.webp` (700 x 1004) e `premium-runas-vaza.webp`
//   (1000 x 1400, a carta nos 84% do meio), e as cores Runas de Gelo, de Fogo, de Ouro, Arcanas (roxo) e de Prata (cinza).
// 2026-12-01: o dono pediu mais 2 cores de cada raridade "pra ter bastante" (6 comuns e 6 raras).
// Tudo em SVG assado em WebP (sem `filter` na carta, por causa do iPhone).
// Uso: node forja-runas.cjs <pasta de saída> <raiz do repo>
const path = require("path");
const sharp = require(path.resolve(process.argv[3], "node_modules/sharp"));
const OUT = process.argv[2];
let seed = 23;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const f = (v, d = 1) => Number(v).toFixed(d);

// Runa inventada: um tronco e 1 a 3 traços em diagonal ou em ângulo, em caixa 10 x 16.
function runePath() {
  const parts = [];
  const stems = rnd() > 0.78 ? [3, 7] : [rnd() > 0.5 ? 3 : 5];
  for (const x of stems) parts.push(`M${x},0V16`);
  const marks = 1 + Math.floor(rnd() * 3);
  for (let i = 0; i < marks; i++) {
    const y = 1 + rnd() * 11;
    const kind = rnd();
    if (kind < 0.4) parts.push(`M${stems[0]},${f(y)}L${f(stems[0] + 5)},${f(y + 3.5)}`);
    else if (kind < 0.7) parts.push(`M${stems[0]},${f(y + 3.5)}L${f(stems[0] + 5)},${f(y)}`);
    else if (kind < 0.85) parts.push(`M${stems[0]},${f(y)}L${f(stems[0] + 4)},${f(y + 2.5)}L${stems[0]},${f(y + 5)}`);
    else parts.push(`M${f(stems[0] - 3)},${f(y)}L${f(stems[0] + 3)},${f(y + 3)}`);
  }
  return parts.join("");
}

// ---------- comum: ferro escovado ----------
const CW0 = 600, CH0 = 860;
const engraved = Array.from({ length: 22 }, () => ({ x: 30 + rnd() * (CW0 - 60), y: 40 + rnd() * (CH0 - 80), s: 1.6 + rnd() * 1.6, r: -12 + rnd() * 24, d: runePath() }));
const engravedSvg = engraved.map((g) => `<g transform="translate(${f(g.x)} ${f(g.y)}) rotate(${f(g.r)}) scale(${f(g.s, 2)})">
  <path d="${g.d}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>
  <path d="${g.d}" fill="none" stroke="#bfe9d2" stroke-opacity=".10" stroke-width=".7" stroke-linecap="round" transform="translate(.6 .7)"/>
</g>`).join("");
const sparks = Array.from({ length: 18 }, () => ({ x: rnd() * CW0, y: CH0 * (0.35 + rnd() * 0.6), r: 0.8 + rnd() * 1.8, o: 0.3 + rnd() * 0.5 }));
const sparkSvg = sparks.map((s) => `<circle cx="${f(s.x)}" cy="${f(s.y)}" r="${f(s.r)}" fill="#c9ffe2" opacity="${f(s.o, 2)}"/>`).join("");
const comumSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CW0}" height="${CH0}" viewBox="0 0 ${CW0} ${CH0}">
<defs>
  <linearGradient id="iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f4a3e"/><stop offset=".45" stop-color="#1d2e27"/><stop offset="1" stop-color="#0f1915"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".04" r=".75"><stop offset="0" stop-color="#7dffc0" stop-opacity=".42"/><stop offset=".55" stop-color="#2fd68a" stop-opacity=".08"/><stop offset="1" stop-color="#2fd68a" stop-opacity="0"/></radialGradient>
  <radialGradient id="vig" cx=".5" cy=".5" r=".76"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
  <filter id="brush" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.002 0.42" numOctaves="2" seed="7"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.75  0 0 0 0 0.86  0 0 0 0 0.8  1.4 0 0 0 -0.55"/>
  </filter>
  <filter id="mottle" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="31"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.02  0 0 0 0 0.05  0 0 0 0 0.04  1.6 0 0 0 -0.62"/>
  </filter>
  <filter id="soft"><feGaussianBlur stdDeviation="0.9"/></filter>
</defs>
<rect width="${CW0}" height="${CH0}" fill="url(#iron)"/>
<rect width="${CW0}" height="${CH0}" filter="url(#brush)" opacity=".5"/>
<rect width="${CW0}" height="${CH0}" filter="url(#mottle)" opacity=".9"/>
<g filter="url(#soft)">${engravedSvg}</g>
<rect width="${CW0}" height="${CH0}" fill="url(#glow)"/>
${sparkSvg}
<rect width="${CW0}" height="${CH0}" fill="url(#vig)"/>
</svg>`;

// ---------- rara: fundo com fileiras de runas ----------
const FW = 700, FH = 1004;
const rows = [];
for (let row = 0; row < 15; row++) {
  const y = 40 + row * 66;
  const lit = 0.18 + 0.5 * Math.max(0, 1 - Math.abs(row - 4) / 9); // as fileiras de cima, perto da aurora, brilham mais
  const glyphs = [];
  for (let x = 26 + (row % 2) * 22; x < FW - 20; x += 44) {
    const on = rnd() < 0.82;
    if (!on) continue;
    glyphs.push(`<path d="${runePath()}" transform="translate(${f(x)} ${f(y)}) scale(2)"/>`);
  }
  rows.push(`<g opacity="${f(lit, 2)}">${glyphs.join("")}</g>`);
}
const runeRowsSvg = rows.join("");
const fundoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${FW}" height="${FH}" viewBox="0 0 ${FW} ${FH}">
<defs>
  <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#123528"/><stop offset=".5" stop-color="#0b1f18"/><stop offset="1" stop-color="#06110d"/></linearGradient>
  <radialGradient id="aurora" cx=".5" cy="0" r=".8"><stop offset="0" stop-color="#8affc9" stop-opacity=".5"/><stop offset=".45" stop-color="#2fd68a" stop-opacity=".16"/><stop offset="1" stop-color="#2fd68a" stop-opacity="0"/></radialGradient>
  <radialGradient id="vig" cx=".5" cy=".5" r=".78"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="4" seed="12"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.75  0 0 0 0 0.68  1.3 0 0 0 -0.6"/>
  </filter>
  <filter id="mist" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.004 0.009" numOctaves="4" seed="3"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.95  0 0 0 0 0.7  1.5 0 0 0 -0.72"/>
  </filter>
  <filter id="halo"><feGaussianBlur stdDeviation="3.2"/></filter>
</defs>
<rect width="${FW}" height="${FH}" fill="url(#stone)"/>
<rect width="${FW}" height="${FH}" filter="url(#grain)" opacity=".35"/>
<g fill="none" stroke="#5dffb0" stroke-width="2.6" stroke-linecap="round" filter="url(#halo)" opacity=".7">${runeRowsSvg}</g>
<g fill="none" stroke="#d8ffec" stroke-width="1.1" stroke-linecap="round">${runeRowsSvg}</g>
<rect width="${FW}" height="${FH}" fill="url(#aurora)"/>
<rect width="${FW}" height="${FH}" filter="url(#mist)" opacity=".35"/>
<rect width="${FW}" height="${FH}" fill="url(#vig)"/>
</svg>`;

// ---------- rara: moldura de ferro ----------
const CW = 1000, CH = 1400, BW = 840, BH = 1176, OX = 80, OY = 112, RO = 76;
const R = (d) => Math.max(8, RO - d);
const rr = (d) => { const x = d, y = d, w = BW - 2 * d, h = BH - 2 * d, r = R(d);
  return `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`; };
const band = (d0, d1) => `${rr(d0)}${rr(d1)}`;
const BR = 150;
const corner = (id, sx, sy) => { const pts = [[0, 0], [BR, 0], [BR - 36, 46], [46, BR - 36], [0, BR]].map(([a, b]) => `${sx < 0 ? BW + sx * a : a},${sy < 0 ? BH + sy * b : b}`).join(" "); return `<clipPath id="${id}"><polygon points="${pts}"/></clipPath>`; };
seed = 77;
const cornerRunes = [runePath(), runePath(), runePath(), runePath()];
const plaqueRune = runePath();
const runeInlay = (d, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${d}" fill="none" stroke="#020806" stroke-opacity=".6" stroke-width="2.6" stroke-linecap="round" transform="translate(.7 .8)"/><path d="${d}" fill="none" stroke="url(#inlay)" stroke-width="2" stroke-linecap="round"/></g>`;
const diamond = `M0,-26L20,0L0,26L-20,0Z`;
const frameSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}">
<defs>
  <linearGradient id="iron" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${BW}" y2="${BH}"><stop offset="0" stop-color="#3a4c44"/><stop offset=".2" stop-color="#a9bdb3"/><stop offset=".38" stop-color="#526a5f"/><stop offset=".55" stop-color="#2c3d36"/><stop offset=".76" stop-color="#93ab9f"/><stop offset="1" stop-color="#3b5047"/></linearGradient>
  <linearGradient id="ironHi" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${BW}" y2="${BH}"><stop offset="0" stop-color="#708a7e"/><stop offset=".25" stop-color="#d6e8df"/><stop offset=".5" stop-color="#6e8a7d"/><stop offset=".75" stop-color="#c0d6cb"/><stop offset="1" stop-color="#5d786b"/></linearGradient>
  <linearGradient id="edge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${BW}" y2="${BH}"><stop offset="0" stop-color="#e9fff4"/><stop offset=".5" stop-color="#9fdcbf"/><stop offset="1" stop-color="#e6fff2"/></linearGradient>
  <linearGradient id="inlay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9ffe4"/><stop offset="1" stop-color="#3fe09a"/></linearGradient>
  ${corner("cTL", 1, 1)}${corner("cTR", -1, 1)}${corner("cBL", 1, -1)}${corner("cBR", -1, -1)}
</defs>
<g transform="translate(${OX} ${OY})">
  <path fill="#06100c" fill-rule="evenodd" d="${band(0, 3)}"/>
  <path fill="url(#iron)" fill-rule="evenodd" d="${band(3, 21)}"/>
  <path d="${rr(8)}" fill="none" stroke="url(#ironHi)" stroke-width="1.6" opacity=".6"/>
  <path d="${rr(15)}" fill="none" stroke="#0a1511" stroke-width="1.2" opacity=".55"/>
  <path fill="url(#edge)" fill-rule="evenodd" d="${band(21, 24)}"/>
  <path fill="#000" fill-opacity=".5" fill-rule="evenodd" d="${band(24, 27.5)}"/>
  ${["cTL", "cTR", "cBL", "cBR"].map((id) => `<g clip-path="url(#${id})"><path fill="url(#ironHi)" fill-rule="evenodd" d="${band(3, 36)}"/><path fill="url(#edge)" fill-rule="evenodd" d="${band(36, 38.5)}"/><path fill="#000" fill-opacity=".45" fill-rule="evenodd" d="${band(38.5, 42)}"/><path fill="#0a1511" fill-opacity=".35" fill-rule="evenodd" d="${band(3, 4.6)}"/></g>`).join("")}
  ${runeInlay(cornerRunes[0], 52, 44, 2.2)}
  ${runeInlay(cornerRunes[1], BW - 52 - 22, 44, 2.2)}
  ${runeInlay(cornerRunes[2], 52, BH - 44 - 35, 2.2)}
  ${runeInlay(cornerRunes[3], BW - 52 - 22, BH - 44 - 35, 2.2)}
  <g transform="translate(${BW / 2} ${BH - 14})"><path d="${diamond}" fill="#020806" opacity=".6" transform="translate(1.4 1.6)"/><path d="${diamond}" fill="url(#ironHi)" stroke="url(#edge)" stroke-width="2"/>${runeInlay(plaqueRune, -10, -16, 2)}</g>
</g></svg>`;

(async () => {
  const comum = await sharp(Buffer.from(comumSvg)).png().toBuffer();
  const fundo = await sharp(Buffer.from(fundoSvg)).png().toBuffer();
  const moldura = await sharp(Buffer.from(frameSvg)).png().toBuffer();
  await sharp(comum).webp({ quality: 90 }).toFile(path.join(OUT, "skin-forja.webp"));
  // Comuns: o mesmo desenho com o tom girado (o verde da Forja vira azul, vermelho; o Ferro é ele sem cor).
  const comuns = { geada: { hue: 55, saturation: 1.05 }, brasa: { hue: -140, saturation: 1.3 }, ferro: { saturation: 0.12, brightness: 1.05 }, bronze: { hue: -105, saturation: 1.1, brightness: 1.05 }, sombra: { hue: 130, saturation: 1.1 } };
  for (const [name, tone] of Object.entries(comuns)) await sharp(comum).modulate(tone).webp({ quality: 90 }).toFile(path.join(OUT, `skin-${name}.webp`));
  await sharp(fundo).webp({ quality: 90 }).toFile(path.join(OUT, "premium-runas.webp"));
  await sharp(moldura).webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(OUT, "premium-runas-vaza.webp"));
  // Raras: fundo e moldura giram juntos.
  const raras = { runasgelo: { hue: 55, saturation: 1.05 }, runasfogo: { hue: -140, saturation: 1.35 }, runasouro: { hue: -105, saturation: 1.1, brightness: 1.05 }, runasarcanas: { hue: 130, saturation: 1.15 }, runasprata: { saturation: 0.12, brightness: 1.05 } };
  for (const [name, tone] of Object.entries(raras)) {
    await sharp(fundo).modulate(tone).webp({ quality: 90 }).toFile(path.join(OUT, `premium-${name}.webp`));
    await sharp(moldura).modulate(tone).webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(OUT, `premium-${name}-vaza.webp`));
  }
  console.log("ok");
})().catch((e) => { console.error(e); process.exit(1); });
