/* eslint-disable */
// Draws the pictures used by "Customize Your Coconut" and saves them into public/images/brand/.
// The pictures are committed, so this only needs to run when the drawing itself is changed:
//
//   NODE_PATH=$(npm root -g) node frontend/art/render.cjs        (needs: npm i -g playwright sharp, and Chrome)
//
//   customizer-coconut.webp     the blank coconut on a dark background (4:5)
//   customizer-straw.webp       the straw with an empty name flag (transparent)
//   personalized-coconut.webp   a finished sample (names engraved, flag filled in) for the product pictures.
//                               Needs the site fonts:  FONTS_DIR=<folder with node_modules/@fontsource/dancing-script>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const sharp = require('sharp');

const OUT = path.join(__dirname, '..', 'public', 'images', 'brand');
const TMP = path.join(__dirname, '.tmp');

// ---------------------------------------------------------------- coconut
const W = 1000, H = 1250, CX = 500, Y0 = 556, Y1 = 1186;

// Half-width of the coconut from the top (u = 0) to the tip (u = 1).
const PROFILE = [[0, 0], [0.003, 84], [0.012, 112], [0.035, 136], [0.08, 172], [0.15, 216], [0.22, 246], [0.32, 262], [0.45, 266], [0.58, 258], [0.68, 236], [0.78, 196], [0.87, 140], [0.94, 80], [0.98, 36], [1, 0]];
function hw(u) {
  // Monotone cubic interpolation through PROFILE.
  const p = PROFILE, n = p.length;
  if (u <= 0) return 0; if (u >= 1) return 0;
  const d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  let i = 0; while (i < n - 2 && u > p[i + 1][0]) i++;
  const h = p[i + 1][0] - p[i][0], t = (u - p[i][0]) / h;
  const h00 = 2 * t ** 3 - 3 * t ** 2 + 1, h10 = t ** 3 - 2 * t ** 2 + t, h01 = -2 * t ** 3 + 3 * t ** 2, h11 = t ** 3 - t ** 2;
  return Math.max(0, h00 * p[i][1] + h10 * h * m[i] + h01 * p[i + 1][1] + h11 * h * m[i + 1]);
}
const yy = (u) => Y0 + u * (Y1 - Y0);
const f1 = (v) => v.toFixed(1);
const pt = (t, u) => `${f1(CX + t * hw(u))} ${f1(yy(u))}`;
const N = 140;
const us = Array.from({ length: N + 1 }, (_, i) => i / N);

const silhouette = `M ${us.map((u) => pt(1, u)).join(' L ')} L ${us.slice().reverse().map((u) => pt(-1, u)).join(' L ')} Z`;

// Knife-cut faces: 8 faces of a 16-sided body are visible, narrower towards the edges.
const edges = [-1];
for (let k = 0; k < 8; k++) edges.push(Math.sin(((-78.75 + k * 22.5) * Math.PI) / 180));
edges.push(1);
const LIGHT = (-32 * Math.PI) / 180;
const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f));
const rgb = (c) => `rgb(${c.join(',')})`;
const DARK = [202, 173, 126], MID = [247, 234, 205], BRIGHT = [255, 252, 242];
const faces = [];
for (let i = 0; i < edges.length - 1; i++) {
  const a = edges[i], b = edges[i + 1];
  const phi = Math.asin(Math.max(-1, Math.min(1, (a + b) / 2)));
  const f = Math.min(1, Math.max(0, Math.pow(Math.max(0, 0.5 + 0.5 * Math.cos(phi - LIGHT)), 1.35) + (i % 2 ? 0.045 : -0.045)));
  const col = f < 0.55 ? mix(DARK, MID, f / 0.55) : mix(MID, BRIGHT, (f - 0.55) / 0.45);
  const d = `M ${us.map((u) => pt(a, u)).join(' L ')} L ${us.slice().reverse().map((u) => pt(b, u)).join(' L ')} Z`;
  faces.push({ d, col: rgb(col) });
}
const ridges = edges.slice(1, -1).map((t) => `M ${us.filter((u) => u > 0.02 && u < 0.84).map((u) => pt(t, u)).join(' L ')}`);

// Where the carving stops and the green skin begins: a soft curve, lower in the middle, slightly uneven.
function ub(t) {
  return 0.775 + 0.062 * (1 - t * t) + 0.006 * Math.sin(t * 9.2 + 0.7) + 0.004 * Math.sin(t * 21 + 2.1);
}
const ts = Array.from({ length: 201 }, (_, i) => -1 + i / 100);
const scallop = ts.map((t) => pt(t, ub(t)));
const skin = `M ${scallop.join(' L ')} L ${us.filter((u) => u >= ub(1)).map((u) => pt(1, u)).join(' L ')} L ${us.filter((u) => u >= ub(-1)).reverse().map((u) => pt(-1, u)).join(' L ')} Z`;
const scallopLine = `M ${scallop.join(' L ')}`;

// Thin fibres that follow the shape (same every time: fixed seed).
let seed = 20261224;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const fibres = [];
for (let k = 0; k < 150; k++) {
  const t = -0.97 + rnd() * 1.94, a = 0.02 + rnd() * 0.5, b = Math.min(0.85, a + 0.12 + rnd() * 0.5), wob = (rnd() - 0.5) * 0.03;
  const d = `M ${us.filter((u) => u >= a && u <= b).map((u) => pt(t + wob * Math.sin(u * 14 + k), u)).join(' L ')}`;
  fibres.push(`<path d="${d}" stroke-width="${f1(0.7 + rnd() * 1.3)}" stroke-opacity="${(0.07 + rnd() * 0.16).toFixed(2)}"/>`);
}

function coconutSvg({ background }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow" cx="50%" cy="64%" r="60%">
      <stop offset="0" stop-color="#2a4133"/><stop offset=".42" stop-color="#15221a"/><stop offset=".8" stop-color="#060a07"/><stop offset="1" stop-color="#000"/>
    </radialGradient>
    <linearGradient id="fadeL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="fadeR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="fadeT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="fadeB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <clipPath id="body"><path d="${silhouette}"/></clipPath>
    <clipPath id="skinClip"><path d="${skin}"/></clipPath>
    <linearGradient id="topDown" x1="0" y1="${Y0}" x2="0" y2="${Y1}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".18" stop-color="#fff" stop-opacity=".06"/>
      <stop offset=".55" stop-color="#7a5a2c" stop-opacity="0"/><stop offset=".8" stop-color="#7a5a2c" stop-opacity=".20"/>
    </linearGradient>
    <linearGradient id="skinAcross" x1="${CX - 240}" y1="0" x2="${CX + 240}" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#2c3a12"/><stop offset=".2" stop-color="#63802a"/><stop offset=".4" stop-color="#a6bb4f"/>
      <stop offset=".62" stop-color="#76932f"/><stop offset=".85" stop-color="#435a1b"/><stop offset="1" stop-color="#232e0e"/>
    </linearGradient>
    <linearGradient id="skinDown" x1="0" y1="${yy(0.775)}" x2="0" y2="${Y1}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#e9dc9a" stop-opacity=".42"/><stop offset=".3" stop-color="#c9c26a" stop-opacity=".10"/>
      <stop offset=".6" stop-color="#3a2f12" stop-opacity=".18"/><stop offset="1" stop-color="#2a1c0a" stop-opacity=".62"/>
    </linearGradient>
    <radialGradient id="shine" cx="38%" cy="30%" r="42%">
      <stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="soft6" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="blur14" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="blur30" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="30"/></filter>
    <!-- fibres running from top to tip -->
    <filter id="fibre" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.11 0.0045" numOctaves="4" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.28  0 0 0 0 0.12  0 0 0 2.6 -1.05"/>
    </filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 1.4 -0.62"/>
    </filter>
    <filter id="pores" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035 0.05" numOctaves="3" seed="11" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.16  0 0 0 0 0.04  0 0 0 2.2 -1.0"/>
    </filter>
  </defs>
  ${background ? `<rect width="${W}" height="${H}" fill="#000"/><rect width="${W}" height="${H}" fill="url(#glow)"/>
  <ellipse cx="${CX}" cy="1196" rx="360" ry="44" fill="#9fd4b0" opacity=".07" filter="url(#blur30)"/>
  <rect x="0" y="0" width="130" height="${H}" fill="url(#fadeL)"/><rect x="${W - 130}" y="0" width="130" height="${H}" fill="url(#fadeR)"/>
  <rect x="0" y="0" width="${W}" height="110" fill="url(#fadeT)"/><rect x="0" y="${H - 60}" width="${W}" height="60" fill="url(#fadeB)"/>` : ''}
  <ellipse cx="${CX + 14}" cy="1190" rx="250" ry="26" fill="#000" opacity="${background ? 0.75 : 0.28}" filter="url(#blur30)"/>
  <ellipse cx="${CX + 6}" cy="1186" rx="120" ry="12" fill="#000" opacity="${background ? 0.85 : 0.4}" filter="url(#blur14)"/>

  <g clip-path="url(#body)">
    <path d="${silhouette}" fill="rgb(${MID.join(',')})"/>
    <g filter="url(#soft)">${faces.map((f) => `<path d="${f.d}" fill="${f.col}"/>`).join('')}</g>
    <g fill="none" stroke="#fffaf0" stroke-opacity=".5" stroke-width="2.2" filter="url(#soft)">${ridges.map((d) => `<path d="${d}"/>`).join('')}</g>
    <g fill="none" stroke="#8a6a3c" stroke-opacity=".16" stroke-width="5" transform="translate(4 0)" filter="url(#soft6)">${ridges.map((d) => `<path d="${d}"/>`).join('')}</g>
    <rect x="${CX - 300}" y="${Y0 - 10}" width="600" height="${Y1 - Y0 + 20}" fill="url(#topDown)"/>
    <rect x="${CX - 300}" y="${Y0 - 10}" width="600" height="${Y1 - Y0 + 20}" filter="url(#fibre)" opacity=".26"/>
    <g fill="none" stroke="#8a5f2a" stroke-linecap="round">${fibres.join('')}</g>
    <rect x="${CX - 300}" y="${Y0 - 10}" width="600" height="${Y1 - Y0 + 20}" filter="url(#grain)" opacity=".16"/>

    <!-- green skin left on the lower part -->
    <g clip-path="url(#skinClip)">
      <path d="${skin}" fill="url(#skinAcross)"/>
      <path d="${skin}" fill="url(#skinDown)"/>
      <rect x="${CX - 300}" y="${yy(0.76)}" width="600" height="${Y1 - yy(0.76) + 10}" filter="url(#pores)" opacity=".5"/>
      <ellipse cx="${CX - 60}" cy="${yy(0.9)}" rx="70" ry="60" fill="#e8f0a8" opacity=".20" filter="url(#blur30)"/>
    </g>
    <path d="${scallopLine}" fill="none" stroke="#3b2a10" stroke-opacity=".34" stroke-width="7" transform="translate(0 5)" filter="url(#soft6)"/>
    <path d="${scallopLine}" fill="none" stroke="#fff8e6" stroke-opacity=".85" stroke-width="3.4" filter="url(#soft)"/>

    <!-- volume: darker towards the outline, a soft shine top-left -->
    <path d="${silhouette}" fill="none" stroke="#5a3c18" stroke-opacity=".32" stroke-width="40" filter="url(#blur14)"/>
    <!-- the flat cut on top -->
    <ellipse cx="${CX}" cy="${Y0 + 10}" rx="116" ry="11" fill="#fffdf6" opacity=".9" filter="url(#soft)"/>
    <ellipse cx="${CX}" cy="${Y0 + 12}" rx="120" ry="13" fill="none" stroke="#7a5a2c" stroke-opacity=".22" stroke-width="2" filter="url(#soft)"/>
    <path d="${silhouette}" fill="url(#shine)"/>
  </g>
  <path d="${silhouette}" fill="none" stroke="#2a1d0c" stroke-opacity=".35" stroke-width="1.5"/>
</svg>`;
}

// ---------------------------------------------------------------- straw + flag
// 360 x 330 box. The straw goes into the coconut at (130, 330) and leans 5° to the left;
// the flag flies to the right near the top. The name is put on it by the website.
const SW = 360, SH = 330, PIVOT = [130, 330];
function strawSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SW * 2}" height="${SH * 2}" viewBox="0 0 ${SW} ${SH}">
  <defs>
    <pattern id="stripes" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(-36)">
      <rect width="15" height="15" fill="#fbfbf7"/><rect width="15" height="5.4" fill="#22a052"/>
    </pattern>
    <linearGradient id="tube" x1="122" y1="0" x2="138" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".28" stop-color="#000" stop-opacity="0"/>
      <stop offset=".45" stop-color="#fff" stop-opacity=".5"/><stop offset=".62" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".42"/>
    </linearGradient>
    <linearGradient id="paper" x1="0" y1="34" x2="0" y2="118" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#fbf7ee"/><stop offset="1" stop-color="#efe8d8"/>
    </linearGradient>
    <linearGradient id="wrap" x1="120" y1="0" x2="146" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".3" stop-color="#000" stop-opacity="0"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset=".72" stop-color="#000" stop-opacity=".05"/>
      <stop offset="1" stop-color="#000" stop-opacity=".16"/>
    </linearGradient>
    <filter id="drop" x="-20%" y="-40%" width="140%" height="190%"><feDropShadow dx="1.5" dy="4" stdDeviation="3.5" flood-color="#000" flood-opacity=".42"/></filter>
    <filter id="b2" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="1.6"/></filter>
    <clipPath id="tubeClip"><rect x="122.5" y="6" width="15" height="330" rx="2"/></clipPath>
  </defs>
  <!-- the hole it goes into -->
  <ellipse cx="${PIVOT[0]}" cy="325.5" rx="15" ry="4" fill="#2a1a08" opacity=".7" filter="url(#b2)"/>
  <g transform="rotate(-5 ${PIVOT[0]} ${PIVOT[1]})">
    <g clip-path="url(#tubeClip)">
      <rect x="110" y="0" width="40" height="340" fill="url(#stripes)"/>
      <rect x="122.5" y="0" width="15" height="340" fill="url(#tube)"/>
    </g>
    <ellipse cx="130" cy="7.2" rx="7.5" ry="2.3" fill="#c9cfc6" stroke="#f4f4ee" stroke-width="1"/>
    <!-- flag -->
    <g filter="url(#drop)">
      <path d="M121 34 H338 L319 76 L338 118 H121 Z" fill="url(#paper)"/>
    </g>
    <path d="M121 34 H146 V118 H121 Z" fill="url(#wrap)"/>
    <path d="M146.5 36 V116" stroke="#000" stroke-opacity=".10" stroke-width="1"/>
    <path d="M153 41 H327.5 L311.5 76 L327.5 111 H153 Z" fill="none" stroke="#be185d" stroke-opacity=".5" stroke-width="1.1"/>
    <path d="M121 34 H338 L319 76 L338 118 H121 Z" fill="none" stroke="#000" stroke-opacity=".08" stroke-width=".8"/>
  </g>
</svg>`;
}

async function main() {
  fs.mkdirSync(TMP, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--no-first-run'] });
  const shoot = async (svg, w, h, file, transparent) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;background:${transparent ? 'transparent' : '#000'}">${svg}</body></html>`);
    await page.screenshot({ path: file, omitBackground: !!transparent, clip: { x: 0, y: 0, width: w, height: h } });
    await page.close();
  };
  await shoot(coconutSvg({ background: true }), W, H, path.join(TMP, 'coconut.png'), false);
  await shoot(coconutSvg({ background: false }), W, H, path.join(TMP, 'coconut-cutout.png'), true);
  await shoot(strawSvg(), SW * 2, SH * 2, path.join(TMP, 'straw.png'), true);
  const made = ['customizer-coconut.webp', 'customizer-straw.webp'];
  const fontFile = process.env.FONTS_DIR && path.join(process.env.FONTS_DIR, 'node_modules/@fontsource/dancing-script/files/dancing-script-latin-700-normal.woff2');
  if (fontFile && fs.existsSync(fontFile)) {
    // Same placement and lettering as the website (see Customizer.jsx).
    const SW_ = 800, SH_ = 1000;
    const html = `<!doctype html><html><head><style>
      @font-face { font-family: 'Dancing Script'; font-weight: 700; src: url('file://${fontFile}') format('woff2'); }
      html, body { margin: 0; background: transparent; }
      .stage { position: relative; width: ${SW_}px; height: ${SH_}px; font-family: 'Dancing Script', cursive; font-weight: 700; }
      .stage > img.c { position: absolute; inset: 0; width: 100%; height: 100%; }
      .straw { position: absolute; left: 50%; top: 45.6%; width: 56.6%; transform: translate(-36.1%, -100%); }
      .straw img { display: block; width: 100%; }
      .flag { position: absolute; left: 58.2%; top: 20.6%; width: 42.2%; height: 17.6%; transform: translate(-50%, -50%) rotate(-5deg);
              display: flex; align-items: center; justify-content: center; color: #14532d; font-size: 34px; white-space: nowrap; }
      .words { position: absolute; left: 50%; top: 65%; width: 58%; transform: translate(-50%, -50%); text-align: center; white-space: pre-line;
               font-size: ${SW_ * 0.105}px; line-height: 1.12; color: #5a3212; opacity: .92; text-shadow: 0 1px 0 rgba(255,255,255,.45), 0 -1px 1px rgba(60,28,6,.28); }
    </style></head><body><div class="stage">
      <img class="c" src="file://${path.join(TMP, 'coconut-cutout.png')}">
      <div class="straw"><img src="file://${path.join(TMP, 'straw.png')}"><div class="flag">Radha &amp; Rupesh</div></div>
      <div class="words">Radha\n&amp;\nRupesh</div>
    </div></body></html>`;
    fs.writeFileSync(path.join(TMP, 'sample.html'), html);
    const page = await browser.newPage({ viewport: { width: SW_, height: SH_ }, deviceScaleFactor: 1 });
    await page.goto('file://' + path.join(TMP, 'sample.html'));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(TMP, 'sample.png'), omitBackground: true, clip: { x: 0, y: 0, width: SW_, height: SH_ } });
    await page.close();
    await sharp(path.join(TMP, 'sample.png')).webp({ quality: 88, alphaQuality: 90 }).toFile(path.join(OUT, 'personalized-coconut.webp'));
    made.push('personalized-coconut.webp');
  } else {
    console.log('FONTS_DIR not set: personalized-coconut.webp was not rebuilt');
  }
  await browser.close();

  await sharp(path.join(TMP, 'coconut.png')).webp({ quality: 88 }).toFile(path.join(OUT, 'customizer-coconut.webp'));
  await sharp(path.join(TMP, 'straw.png')).webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(OUT, 'customizer-straw.webp'));
  for (const f of made) console.log(f, fs.statSync(path.join(OUT, f)).size);
}
main().catch((e) => { console.error(e); process.exit(1); });
