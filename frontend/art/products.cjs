/* eslint-disable */
// Draws the pictures used when a product has no photo of its own yet, and the Banta Bro bottles.
// They are saved into public/images/brand/ and committed, so this only runs when a drawing is changed:
//
//   FONTS_DIR=<folder with node_modules/@fontsource/{playfair-display,dancing-script,poppins}> \
//   NODE_PATH=$(npm root -g) node frontend/art/products.cjs      (needs: npm i -g playwright sharp, and Chrome)
//
//   banta-bro-bottles.webp    three goli soda bottles (transparent, shown on the dark Banta Bro panels)
//   banta-bro-share.jpg       the picture WhatsApp / Facebook show when the Banta Bro page link is shared
//   product-stirrers.webp     drink stirrers with name toppers
//   product-hip-flask.webp    engraved hip flasks
//   product-stamp.webp        custom stamp with its print
//
// Every one of them can be replaced with a real photo from the website editor.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const sharp = require('sharp');

const OUT = path.join(__dirname, '..', 'public', 'images', 'brand');
const TMP = path.join(__dirname, '.tmp');
const FONTS = process.env.FONTS_DIR && path.join(process.env.FONTS_DIR, 'node_modules/@fontsource');
if (!FONTS || !fs.existsSync(FONTS)) { console.error('Set FONTS_DIR (see the top of this file).'); process.exit(1); }
const ONLY = process.argv.slice(2);

const face = (family, pkg, weight, style = 'normal') =>
  `@font-face{font-family:'${family}';font-weight:${weight};font-style:${style};src:url('file://${path.join(FONTS, pkg, 'files', `${pkg}-latin-${weight}-${style}.woff2`)}') format('woff2');}`;
const FONT_CSS = [
  face('Playfair Display', 'playfair-display', 700), face('Playfair Display', 'playfair-display', 700, 'italic'),
  face('Playfair Display', 'playfair-display', 600, 'italic'),
  face('Dancing Script', 'dancing-script', 700), face('Poppins', 'poppins', 600), face('Poppins', 'poppins', 500),
].join('\n');

let seed = 1;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const f1 = (v) => (Math.round(v * 10) / 10).toString();

// ------------------------------------------------------------------ goli soda (Codd-neck) bottle
// Local box: centre line x = 0, top y = 0, base y = 620. Right-hand outline, top to bottom, as cubic curves.
const B0 = [30, 0];
const BSEG = [
  [38, 0, 42, 6, 42, 17], [42, 28, 38, 34, 32, 36],        // thick glass lip
  [32, 46, 32, 58, 32, 68], [32, 79, 43, 83, 43, 97],      // neck, widening into the marble chamber
  [43, 104, 43, 111, 43, 118], [43, 133, 25, 135, 25, 148], // the pinch that holds the marble
  [25, 160, 37, 163, 37, 178], [37, 185, 38, 192, 38, 199],
  [39, 236, 79, 238, 79, 280],                              // shoulder
  [79, 380, 79, 490, 79, 594], [79, 610, 69, 620, 55, 620], // body and base
];
function bottlePath() {
  let d = `M ${B0[0]} ${B0[1]}`;
  BSEG.forEach((s) => { d += ` C ${s.join(' ')}`; });
  const pts = [B0, ...BSEG.map((s) => [s[4], s[5]])];
  d += ` L ${-pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}`;
  for (let i = BSEG.length - 1; i >= 0; i--) {
    const s = BSEG[i], to = pts[i];
    d += ` C ${-s[2]} ${s[3]} ${-s[0]} ${s[1]} ${-to[0]} ${to[1]}`;
  }
  return `${d} Z`;
}
const BOTTLE = bottlePath();

function bottle({ id, x, y, s = 1, rot = 0, top, bottom, deep, label }) {
  seed = id.length * 977 + 13;
  const bubbles = [];
  for (let i = 0; i < 26; i++) {
    const bx = -62 + rnd() * 124, by = 232 + rnd() * 372, r = 1.6 + rnd() * 3.6;
    if (by > 322 && by < 494) continue; // behind the label
    bubbles.push(`<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(r)}" fill="#fff" fill-opacity="${(0.10 + rnd() * 0.16).toFixed(2)}" stroke="#fff" stroke-opacity="${(0.35 + rnd() * 0.3).toFixed(2)}" stroke-width=".8"/>`);
  }
  const L = label;
  return `<g transform="translate(${x} ${y}) rotate(${rot} 0 620) scale(${s})">
    <ellipse cx="6" cy="622" rx="96" ry="11" fill="#000" opacity=".55" filter="url(#blur8)"/>
    <clipPath id="${id}-in"><path d="${BOTTLE}"/></clipPath>
    <linearGradient id="${id}-liq" x1="0" y1="205" x2="0" y2="620" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${bottom}"/><stop offset="1" stop-color="${deep}"/>
    </linearGradient>
    <g clip-path="url(#${id}-in)">
      <path d="${BOTTLE}" fill="#cdeee6" fill-opacity=".17"/>
      <rect x="-90" y="207" width="180" height="420" fill="url(#${id}-liq)" opacity=".93"/>
      <ellipse cx="0" cy="207" rx="44" ry="5.5" fill="#fff" opacity=".42"/>
      <rect x="-90" y="207" width="180" height="420" fill="url(#roundness)"/>
      ${bubbles.join('')}
      <!-- the marble that seals a goli soda bottle -->
      <circle cx="0" cy="112" r="15.5" fill="url(#marble)"/>
      <circle cx="-5" cy="106" r="4.2" fill="#fff" opacity=".8"/>
      <path d="M -9 118 Q 0 126 10 116" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>

      <!-- label -->
      <path d="M -82 330 Q 0 344 82 330 L 82 486 Q 0 500 -82 486 Z" fill="${L.bg}"/>
      <path d="M -82 339 Q 0 353 82 339" fill="none" stroke="${L.line}" stroke-width="2.2"/>
      <path d="M -82 477 Q 0 491 82 477" fill="none" stroke="${L.line}" stroke-width="2.2"/>
      <path d="M -82 344.5 Q 0 358.5 82 344.5" fill="none" stroke="${L.line}" stroke-width=".8" opacity=".7"/>
      <path d="M -82 471.5 Q 0 485.5 82 471.5" fill="none" stroke="${L.line}" stroke-width=".8" opacity=".7"/>
      <text x="0" y="377" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="8.6" letter-spacing="3.4" fill="${L.small}">${L.over}</text>
      ${L.lines.map((t, i) => `<text x="0" y="${L.y0 + i * L.lh}" text-anchor="middle" font-family="Playfair Display" font-weight="700" font-size="${L.size}" letter-spacing="${L.ls}" fill="${L.ink}">${t}</text>`).join('')}
      <text x="0" y="465" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="7.4" letter-spacing="2.6" fill="${L.small}">${L.under}</text>
      <path d="M -82 330 Q 0 344 82 330 L 82 486 Q 0 500 -82 486 Z" fill="url(#roundness)"/>

      <!-- light on the glass -->
      <rect x="-60" y="286" width="13" height="300" rx="6.5" fill="#fff" opacity=".34"/>
      <rect x="-40" y="300" width="4" height="250" rx="2" fill="#fff" opacity=".2"/>
      <rect x="57" y="292" width="5" height="290" rx="2.5" fill="#fff" opacity=".16"/>
      <path d="M -22 40 L -22 78" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
      <path d="M -27 190 Q -30 232 -62 262" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/>
    </g>
    <path d="${BOTTLE}" fill="none" stroke="#d9f5ee" stroke-opacity=".8" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M -41 17 Q 0 27 41 17" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="0" cy="2.5" rx="29" ry="4" fill="#eafaf5" opacity=".5"/>
  </g>`;
}

const CREAM = { bg: '#fbf3df', line: '#c9a43c', small: '#7a6328', ink: '#12301f' };
const GREEN = { bg: '#0f2a1d', line: '#dcb94f', small: '#e7d28c', ink: '#e9cd72' };
const BOTTLES = [
  { id: 'lemon', x: 232, y: 96, s: 0.9, rot: -5, top: '#fdf0a3', bottom: '#f2cc2e', deep: '#c9950c',
    label: { ...CREAM, over: 'GOLI SODA', lines: ['LEMON'], size: 34, ls: 2.4, y0: 428, lh: 0, under: 'TANGY &amp; FRESH' } },
  { id: 'kala', x: 768, y: 96, s: 0.9, rot: 5, top: '#c9a2f2', bottom: '#8540c9', deep: '#4c1d86',
    label: { ...CREAM, over: 'GOLI SODA', lines: ['KALA', 'KHATTA'], size: 27, ls: 1.6, y0: 409, lh: 30, under: 'SWEET &amp; SOUR' } },
  { id: 'banta', x: 500, y: 60, s: 1.06, rot: 0, top: '#bdf0b2', bottom: '#46b86a', deep: '#1c7a45',
    label: { ...GREEN, over: 'EST. IN DELHI', lines: ['BANTA', 'BRO'], size: 31, ls: 2.6, y0: 410, lh: 33, under: 'BY MR COCONETTO' } },
];
BOTTLES[2].label.over = 'LUXURY RETRO';

const DEFS = `<defs>
  <filter id="blur8" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="blur3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
  <linearGradient id="roundness" x1="-82" y1="0" x2="82" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".16" stop-color="#000" stop-opacity=".06"/>
    <stop offset=".3" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".82" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".4"/>
  </linearGradient>
  <radialGradient id="marble" cx="38%" cy="34%" r="70%">
    <stop offset="0" stop-color="#f1fdff"/><stop offset=".45" stop-color="#7fd8ee"/><stop offset="1" stop-color="#1b86ad"/>
  </radialGradient>
</defs>`;

const sparkle = (x, y, r, o = 1) => `<path transform="translate(${x} ${y})" d="M 0 ${-r} C ${r * 0.12} ${-r * 0.3} ${r * 0.3} ${-r * 0.12} ${r} 0 C ${r * 0.3} ${r * 0.12} ${r * 0.12} ${r * 0.3} 0 ${r} C ${-r * 0.12} ${r * 0.3} ${-r * 0.3} ${r * 0.12} ${-r} 0 C ${-r * 0.3} ${-r * 0.12} ${-r * 0.12} ${-r * 0.3} 0 ${-r} Z" fill="#e9cd72" opacity="${o}"/>`;

function bottlesSvg(w = 1000, h = 760) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 1000 760">${DEFS}
    ${sparkle(118, 250, 17, 0.9)}${sparkle(880, 196, 21, 0.95)}${sparkle(356, 92, 11, 0.7)}${sparkle(664, 138, 9, 0.6)}${sparkle(905, 520, 10, 0.55)}${sparkle(92, 560, 8, 0.5)}
    ${BOTTLES.map(bottle).join('')}
  </svg>`;
}

function shareHtml() {
  return `<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:#0c1a14;
      background-image:radial-gradient(rgba(255,255,255,.05) 1px, transparent 1px), radial-gradient(55% 90% at 82% 40%, rgba(34,120,80,.42), transparent 70%);background-size:24px 24px, 100% 100%;color:#fff;font-family:Poppins">
    <div style="position:absolute;left:74px;top:78px;display:flex;align-items:center;gap:18px">
      <div style="width:66px;height:66px;border-radius:50%;background:linear-gradient(135deg,#f0dc98,#d6b24a 55%,#a67c17);display:flex;align-items:center;justify-content:center;font-family:'Playfair Display';font-weight:700;font-size:25px;color:#1b1606">BB</div>
      <div style="font-size:15px;font-weight:600;letter-spacing:6px;color:rgba(255,255,255,.72)">BY MR COCONETTO</div>
    </div>
    <div style="position:absolute;left:74px;top:186px;width:640px;font-family:'Playfair Display';font-weight:700;font-size:92px;line-height:1.04">Banta Bro</div>
    <div style="position:absolute;left:74px;top:300px;width:660px;font-family:'Playfair Display';font-weight:700;font-size:56px;line-height:1.12"><span style="font-style:italic;color:#dcb94f">Luxury Retro</span><br>Goli Soda Bar</div>
    <div style="position:absolute;left:74px;top:476px;width:600px;font-size:23px;font-weight:500;line-height:1.5;color:rgba(255,255,255,.82)">Customized glass bottles and a live bar for weddings, sangeets and corporate events.</div>
    <div style="position:absolute;right:26px;top:74px">${bottlesSvg(640, 486)}</div>
  </div>`;
}

// ------------------------------------------------------------------ drink stirrers
const GOLD = `<linearGradient id="gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c7412"/><stop offset=".22" stop-color="#f3d977"/><stop offset=".45" stop-color="#fff6cf"/><stop offset=".62" stop-color="#e2bb45"/><stop offset="1" stop-color="#a47a14"/></linearGradient>
  <linearGradient id="goldFlat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c2"/><stop offset=".35" stop-color="#ecc955"/><stop offset=".7" stop-color="#c79a22"/><stop offset="1" stop-color="#f1d776"/></linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b98952"/><stop offset=".3" stop-color="#e9c898"/><stop offset=".6" stop-color="#d8b07a"/><stop offset="1" stop-color="#a87843"/></linearGradient>
  <linearGradient id="woodFlat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d3a6"/><stop offset=".5" stop-color="#d9b17b"/><stop offset="1" stop-color="#c0935a"/></linearGradient>
  <filter id="lift" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="5" dy="12" stdDeviation="9" flood-color="#3a2a08" flood-opacity=".28"/></filter>
  <filter id="liftS" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="3" dy="7" stdDeviation="5" flood-color="#3a2a08" flood-opacity=".3"/></filter>`;

function stirrersSvg() {
  // Three stirrers held like a small bunch: each is a stick of length L with a topper above it,
  // standing on (bx, 772) and leaning by `lean` degrees.
  const stick = (L, fill, edge) => `<rect x="-7" y="-6" width="14" height="${L + 6}" rx="7" fill="url(#${fill})" stroke="${edge}" stroke-width="1"/>
    <rect x="-3" y="4" width="2.4" height="${L - 24}" rx="1.2" fill="#fff" opacity=".5"/>`;
  const place = (bx, L, lean) => `translate(${bx} ${772 - L}) rotate(${lean} 0 ${L})`;
  const grain = Array.from({ length: 9 }, (_, i) => `<path d="M ${-5 + i * 1.2} ${20 + i * 11} q 2 60 -1 ${150 + i * 9}" stroke="#8a5f2c" stroke-opacity=".28" stroke-width=".8" fill="none"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><defs>${GOLD}</defs>
    <!-- left: round monogram topper, mirror gold -->
    <g transform="${place(372, 500, -25)}" filter="url(#lift)">
      ${stick(500, 'gold', '#8f6a10')}
      <circle cx="0" cy="-70" r="80" fill="url(#goldFlat)" stroke="#8f6a10" stroke-width="1.6"/>
      <circle cx="0" cy="-70" r="67" fill="none" stroke="#7d5c0c" stroke-opacity=".75" stroke-width="2"/>
      <circle cx="0" cy="-70" r="61.5" fill="none" stroke="#7d5c0c" stroke-opacity=".45" stroke-width="1"/>
      <g transform="rotate(25 0 -70)">
        <text x="0" y="-51" text-anchor="middle" font-family="Playfair Display" font-style="italic" font-weight="700" font-size="54" fill="#6b4e08">R<tspan font-size="34" dy="-6">&amp;</tspan><tspan dy="6">R</tspan></text>
      </g>
      <path d="M -48 -116 Q -18 -143 26 -136" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>
    </g>
    <!-- right: wooden heart topper -->
    <g transform="${place(428, 500, 25)}" filter="url(#lift)">
      ${stick(500, 'wood', '#8a5f2c')}${grain}
      <g transform="translate(0 -6) scale(.9)">
        <path d="M 0 -12 C -34 -42 -96 -74 -96 -128 C -96 -168 -62 -190 -34 -190 C -16 -190 -4 -180 0 -166 C 4 -180 16 -190 34 -190 C 62 -190 96 -168 96 -128 C 96 -74 34 -42 0 -12 Z" fill="url(#woodFlat)" stroke="#8a5f2c" stroke-width="1.7"/>
        <g transform="rotate(-25 0 -118)">
          <text x="0" y="-112" text-anchor="middle" font-family="Dancing Script" font-weight="700" font-size="50" fill="#6a441a">Cheers!</text>
          <text x="0" y="-84" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="10.5" letter-spacing="3" fill="#7c5424">SANGEET NIGHT</text>
        </g>
      </g>
    </g>
    <!-- middle: name topper cut in mirror gold -->
    <g transform="${place(400, 596, 0)}" filter="url(#lift)">
      ${stick(596, 'gold', '#8f6a10')}
      <rect x="-150" y="-20" width="300" height="13" rx="6.5" fill="url(#goldFlat)" stroke="#8f6a10" stroke-width="1"/>
      <text x="0" y="-20" text-anchor="middle" font-family="Dancing Script" font-weight="700" font-size="66" fill="url(#goldFlat)" stroke="#8f6a10" stroke-width="1.3" paint-order="stroke">Radha &amp; Rupesh</text>
      <path d="M -138 -13.5 H 138" stroke="#fff" stroke-opacity=".65" stroke-width="2.2" stroke-linecap="round"/>
    </g>
  </svg>`;
}

// ------------------------------------------------------------------ hip flasks
function flaskShape(body, opts = {}) {
  // Box: 300 wide (x -150..150), body from y = 70 to 500, cap above the right shoulder.
  const shape = 'M -150 150 C -150 102 -112 70 -64 70 L 64 70 C 112 70 150 102 150 150 L 150 446 C 150 480 126 500 96 500 L -96 500 C -126 500 -150 480 -150 446 Z';
  return `<g>
    <path d="${shape}" fill="url(#${body})" stroke="${opts.edge}" stroke-width="2"/>
    ${opts.brush ? `<path d="${shape}" fill="url(#brush)" opacity=".5"/>` : ''}
    <path d="${shape}" fill="url(#flaskRound)"/>
    <path d="M -150 196 Q 0 214 150 196" fill="none" stroke="${opts.seam}" stroke-width="1.6"/>
    <path d="M -150 420 Q 0 438 150 420" fill="none" stroke="${opts.seam}" stroke-width="1.6"/>
    <!-- neck, cap and its hinged arm -->
    <rect x="52" y="48" width="62" height="26" rx="4" fill="url(#${opts.cap})" stroke="${opts.edge}" stroke-width="1.6"/>
    <rect x="44" y="6" width="78" height="46" rx="9" fill="url(#${opts.cap})" stroke="${opts.edge}" stroke-width="1.8"/>
    ${Array.from({ length: 11 }, (_, i) => `<path d="M ${51 + i * 6.4} 12 v 34" stroke="${opts.edge}" stroke-opacity=".45" stroke-width="1.2"/>`).join('')}
    <path d="M 122 22 C 150 22 160 44 160 74 L 160 132" fill="none" stroke="url(#${opts.cap})" stroke-width="11" stroke-linecap="round"/>
    <path d="M 122 22 C 150 22 160 44 160 74 L 160 132" fill="none" stroke="${opts.edge}" stroke-opacity=".5" stroke-width="1.4"/>
    <circle cx="160" cy="134" r="8.5" fill="url(#${opts.cap})" stroke="${opts.edge}" stroke-width="1.6"/>
    <rect x="-128" y="92" width="12" height="372" rx="6" fill="#fff" opacity="${opts.shine}"/>
  </g>`;
}
function flaskSvg() {
  const brush = Array.from({ length: 150 }, (_, i) => `<path d="M 0 ${i * 2.9 + (i % 3) * 0.6} H 300" stroke="${i % 2 ? '#fff' : '#3b4248'}" stroke-opacity="${(0.05 + ((i * 37) % 11) / 90).toFixed(3)}" stroke-width=".9"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><defs>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f878e"/><stop offset=".18" stop-color="#dfe4e8"/><stop offset=".42" stop-color="#f7f9fa"/><stop offset=".66" stop-color="#bcc3c9"/><stop offset="1" stop-color="#737b83"/></linearGradient>
    <linearGradient id="steelCap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6f777e"/><stop offset=".35" stop-color="#eef1f3"/><stop offset=".7" stop-color="#aab1b7"/><stop offset="1" stop-color="#666e75"/></linearGradient>
    <linearGradient id="black" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b1c1f"/><stop offset=".3" stop-color="#3a3c41"/><stop offset=".6" stop-color="#26272b"/><stop offset="1" stop-color="#121315"/></linearGradient>
    <linearGradient id="goldCap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c7412"/><stop offset=".3" stop-color="#f6e08a"/><stop offset=".62" stop-color="#d8ae3b"/><stop offset="1" stop-color="#96700f"/></linearGradient>
    <linearGradient id="goldInk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e39a"/><stop offset=".5" stop-color="#d9b245"/><stop offset="1" stop-color="#f0d374"/></linearGradient>
    <linearGradient id="flaskRound" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>
    <pattern id="brush" width="300" height="436" patternUnits="userSpaceOnUse" x="-150" y="68">${brush}</pattern>
    <filter id="lift" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="8" dy="16" stdDeviation="13" flood-color="#1c2a22" flood-opacity=".3"/></filter>
  </defs>
    <!-- behind: brushed steel -->
    <g transform="translate(250 126) rotate(-11 0 290) scale(.98)" filter="url(#lift)">
      ${flaskShape('steel', { edge: '#5f676e', seam: 'rgba(60,68,75,.38)', cap: 'steelCap', shine: 0.5, brush: true })}
      <text x="-22" y="291.5" text-anchor="middle" font-family="Dancing Script" font-weight="700" font-size="56" fill="#fff" opacity=".4">Best Man</text>
      <text x="-22" y="290" text-anchor="middle" font-family="Dancing Script" font-weight="700" font-size="56" fill="#59626a">Best Man</text>
      <text x="-22" y="330" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="12.5" letter-spacing="5" fill="#5f686f">ARJUN</text>
    </g>
    <!-- in front: matte black with gold engraving -->
    <g transform="translate(520 236) rotate(7 0 290) scale(1.04)" filter="url(#lift)">
      ${flaskShape('black', { edge: '#0b0b0c', seam: 'rgba(255,255,255,.1)', cap: 'goldCap', shine: 0.13 })}
      <circle cx="0" cy="292" r="86" fill="none" stroke="url(#goldInk)" stroke-width="2.6"/>
      <circle cx="0" cy="292" r="77" fill="none" stroke="url(#goldInk)" stroke-width="1" opacity=".8"/>
      <text x="0" y="316" text-anchor="middle" font-family="Playfair Display" font-style="italic" font-weight="700" font-size="74" fill="url(#goldInk)">R<tspan font-size="44" dy="-8">&amp;</tspan><tspan dy="8">R</tspan></text>
      <text x="0" y="412" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="13" letter-spacing="5.5" fill="url(#goldInk)">RADHA &amp; RUPESH</text>
    </g>
  </svg>`;
}

// ------------------------------------------------------------------ custom stamp
function stampSvg() {
  const ring = (r, w, o = 1) => `<circle cx="0" cy="0" r="${r}" fill="none" stroke="#166534" stroke-width="${w}" opacity="${o}"/>`;
  // Words that follow the ring.
  const arc = (id, r, sweep) => `<path id="${id}" d="M ${-r} 0 A ${r} ${r} 0 0 ${sweep} ${r} 0" fill="none"/>`;
  const print = `<g>
    ${ring(128, 5)}${ring(116, 1.6, 0.9)}${ring(78, 1.6, 0.9)}
    <defs>${arc('arcTop', 91, 1)}${arc('arcBottom', 103, 0)}</defs>
    <text font-family="Poppins" font-weight="600" font-size="17" letter-spacing="5.2" fill="#166534"><textPath href="#arcTop" startOffset="50%" text-anchor="middle">RADHA &amp; RUPESH</textPath></text>
    <text font-family="Poppins" font-weight="600" font-size="14.5" letter-spacing="4.6" fill="#166534"><textPath href="#arcBottom" startOffset="50%" text-anchor="middle">#RADHAWEDSRUPESH</textPath></text>
    <text x="0" y="24" text-anchor="middle" font-family="Playfair Display" font-style="italic" font-weight="700" font-size="76" fill="#166534">R<tspan font-size="44" dy="-8">&amp;</tspan><tspan dy="8">R</tspan></text>
    <circle cx="-103" cy="0" r="3.4" fill="#166534"/><circle cx="103" cy="0" r="3.4" fill="#166534"/>
  </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><defs>
    <linearGradient id="handle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4a22"/><stop offset=".25" stop-color="#c98a4e"/><stop offset=".45" stop-color="#e8b57a"/><stop offset=".7" stop-color="#b9783f"/><stop offset="1" stop-color="#6f411c"/></linearGradient>
    <linearGradient id="collar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c7412"/><stop offset=".3" stop-color="#f6e08a"/><stop offset=".62" stop-color="#d8ae3b"/><stop offset="1" stop-color="#96700f"/></linearGradient>
    <linearGradient id="rubber" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0f3a22"/><stop offset=".4" stop-color="#1f6a3e"/><stop offset="1" stop-color="#0c2f1b"/></linearGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#f3ecd9"/></linearGradient>
    <filter id="lift" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="6" dy="14" stdDeviation="12" flood-color="#2a2010" flood-opacity=".26"/></filter>
    <filter id="liftS" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="10" dy="16" stdDeviation="12" flood-color="#2a2010" flood-opacity=".34"/></filter>
    <!-- the ink is never perfectly even -->
    <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.42" result="holes"/>
      <feComposite in="SourceGraphic" in2="holes" operator="in"/>
    </filter>
  </defs>
    <!-- the card with the print -->
    <g transform="translate(300 470) rotate(-7)" filter="url(#lift)">
      <rect x="-232" y="-206" width="464" height="412" rx="16" fill="url(#paper)" stroke="#e2d8bd" stroke-width="1.5"/>
      <g filter="url(#ink)" opacity=".93">${print}</g>
    </g>
    <!-- the stamp -->
    <g transform="translate(566 86) rotate(9 0 420)" filter="url(#liftS)">
      <ellipse cx="0" cy="52" rx="62" ry="50" fill="url(#handle)" stroke="#5a3415" stroke-width="1.6"/>
      <path d="M -34 92 C -30 124 -26 150 -30 186 L 30 186 C 26 150 30 124 34 92 Z" fill="url(#handle)" stroke="#5a3415" stroke-width="1.6"/>
      <ellipse cx="-22" cy="34" rx="16" ry="22" fill="#fff" opacity=".28"/>
      <rect x="-46" y="182" width="92" height="22" rx="7" fill="url(#collar)" stroke="#7d5c0c" stroke-width="1.4"/>
      <path d="M -52 204 C -70 250 -104 286 -112 330 L 112 330 C 104 286 70 250 52 204 Z" fill="url(#handle)" stroke="#5a3415" stroke-width="1.6"/>
      <path d="M -34 214 C -48 250 -76 288 -84 322" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="7" stroke-linecap="round"/>
      <rect x="-122" y="328" width="244" height="46" rx="8" fill="url(#handle)" stroke="#5a3415" stroke-width="1.6"/>
      <rect x="-116" y="372" width="232" height="26" rx="5" fill="url(#rubber)" stroke="#092214" stroke-width="1.4"/>
      <path d="M -108 380 H 108" stroke="#fff" stroke-opacity=".16" stroke-width="2"/>
    </g>
  </svg>`;
}

// ------------------------------------------------------------------ render
async function main() {
  fs.mkdirSync(TMP, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--no-first-run'] });
  const shoot = async (name, body, w, h, transparent) => {
    const file = path.join(TMP, `${name}.html`);
    fs.writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><style>${FONT_CSS} html,body{margin:0;background:${transparent ? 'transparent' : '#0c1a14'}}</style></head><body>${body}</body></html>`);
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.goto(`file://${file}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const png = path.join(TMP, `${name}.png`);
    await page.screenshot({ path: png, omitBackground: !!transparent, clip: { x: 0, y: 0, width: w, height: h } });
    await page.close();
    return png;
  };
  const jobs = {
    'banta-bro-bottles.webp': async (out) => sharp(await shoot('bottles', bottlesSvg(), 1000, 760, true)).webp({ quality: 88, alphaQuality: 92 }).toFile(out),
    'banta-bro-share.jpg': async (out) => sharp(await shoot('share', shareHtml(), 1200, 630, false)).jpeg({ quality: 86, mozjpeg: true }).toFile(out),
    'product-stirrers.webp': async (out) => sharp(await shoot('stirrers', stirrersSvg(), 800, 800, true)).webp({ quality: 88, alphaQuality: 92 }).toFile(out),
    'product-hip-flask.webp': async (out) => sharp(await shoot('flask', flaskSvg(), 800, 800, true)).webp({ quality: 88, alphaQuality: 92 }).toFile(out),
    'product-stamp.webp': async (out) => sharp(await shoot('stamp', stampSvg(), 800, 800, true)).webp({ quality: 88, alphaQuality: 92 }).toFile(out),
  };
  for (const [name, job] of Object.entries(jobs)) {
    if (ONLY.length && !ONLY.some((o) => name.includes(o))) continue;
    await job(path.join(OUT, name));
    console.log(name, fs.statSync(path.join(OUT, name)).size);
  }
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
