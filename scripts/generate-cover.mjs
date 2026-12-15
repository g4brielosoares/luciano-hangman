// Gera docs/cover.svg, a capa do README (rode com `npm run cover`).
// A fonte Rubik vai embutida: SVG aberto como imagem (como no GitHub) não carrega fontes de fora.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const FONT = 'node_modules/@fontsource-variable/rubik/files/rubik-latin-wght-normal.woff2';
const OUT = 'docs/cover.svg';

// Mesma paleta de src/styles/tokens.css.
const C = {
  bg: '#f2fcf5',
  screen: '#ddf8e6',
  scan: '#b8f0cc',
  green300: '#86e5a9',
  green400: '#54d98a',
  ink: '#0d2618',
  inkSoft: '#3d5a49',
  danger: '#ff5c5c',
  lost: '#c9d3cd',
  wood: '#cf8f4f',
  woodDark: '#8f5a2b',
  nail: '#c9d3cd',
  rope: '#e3c27f',
};

// Contorno da tela de tubo (src/ui/crt.ts), num quadrado de 100.
const CRT =
  'M16 4Q50 -3 84 4C93 5.9 94.1 7 96 16Q103 50 96 84C94.1 93 93 94.1 84 96' +
  'Q50 103 16 96C7 94.1 5.9 93 4 84Q-3 50 4 16C5.9 7 7 5.9 16 4Z';

// Coração (src/ui/Hearts.svelte), num quadro de 24 × 22.
const HEART =
  'M12 20.5C7 17 2.5 13.5 2.5 8.5A4.75 4.75 0 0 1 12 6.4A4.75 4.75 0 0 1 21.5 8.5C21.5 13.5 17 17 12 20.5Z';
const HEART_LEFT =
  'M12 20.5C7 17 2.5 13.5 2.5 8.5A4.75 4.75 0 0 1 12 6.4L13.2 10 10.8 13.2 13 16.4Z';
const HEART_RIGHT =
  'M12 6.4A4.75 4.75 0 0 1 21.5 8.5C21.5 13.5 17 17 12 20.5L13 16.4 10.8 13.2 13.2 10Z';

const W = 1280;
const H = 440;

/** Tábua pregada da forca (coordenadas do viewBox 220 de HangmanFigure). */
function plank({ x, y, w, h, grain, nails, transform = '' }) {
  return `<g${transform ? ` transform="${transform}"` : ''}>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${C.wood}" stroke="${C.ink}" stroke-width="3"/>
      <path d="${grain}" stroke="${C.woodDark}" stroke-width="1.5" stroke-linecap="round"/>
      ${nails.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.6" fill="${C.nail}" stroke="${C.ink}" stroke-width="1.5"/>`).join('')}
    </g>`;
}

/** Forca no meio da partida: estrutura completa, boneco sem a perna esquerda. */
const figure = `
    ${plank({ x: 36, y: 16, w: 14, h: 186, grain: 'M41 40v70M45 130v52', nails: [[43, 190]] })}
    ${plank({
      x: 14,
      y: 198,
      w: 128,
      h: 14,
      grain: 'M26 203h44M82 207h48',
      nails: [
        [23, 205],
        [133, 205],
      ],
    })}
    ${plank({
      x: 28,
      y: 14,
      w: 124,
      h: 13,
      grain: 'M60 18h50M90 23h46',
      nails: [
        [43, 20.5],
        [144, 20.5],
      ],
    })}
    ${plank({
      x: -34,
      y: -5.5,
      w: 68,
      h: 11,
      grain: 'M-22 -1h34',
      nails: [
        [-27, 0],
        [27, 0],
      ],
      transform: 'translate(70 50) rotate(-45)',
    })}
    <path d="M132 27V57" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>
    <path d="M132 27V57" stroke="${C.rope}" stroke-width="5" stroke-linecap="round"/>
    <g fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round">
      <circle cx="132" cy="72" r="14"/>
      <path d="M132 86v52M132 98l22 22M132 98l-22 22M132 138l18 38"/>
    </g>
    <rect x="126" y="86" width="12" height="12" rx="3" fill="${C.rope}" stroke="${C.ink}" stroke-width="2"/>
    <path d="M126 90h12M126 94h12" stroke="${C.ink}" stroke-width="1.5"/>
    <path d="M126 71h.01M138 71h.01" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;

/** Tela de tubo com a forca dentro, lado `size`. */
function crt(x, y, size) {
  const s = size / 100;
  const inset = size * 0.08;
  const k = (size - 2 * inset) / 220;
  return `
  <g transform="translate(${x} ${y + 10}) scale(${s})"><path d="${CRT}" fill="${C.ink}"/></g>
  <g transform="translate(${x} ${y}) scale(${s})">
    <path d="${CRT}" fill="${C.screen}"/>
    <path d="${CRT}" fill="url(#scanlines)"/>
    <path d="${CRT}" fill="none" stroke="${C.ink}" stroke-width="${6 / s}"/>
  </g>
  <g transform="translate(${x + inset} ${y + inset}) scale(${k})" filter="url(#figure-shadow)">${figure}
  </g>`;
}

/** Fileira de corações: os últimos `lost` rachados e cinzas. */
function hearts(x, y, size, total, lost) {
  const s = size / 24;
  const gap = size * 0.35;
  return Array.from({ length: total }, (_, i) => {
    const tx = x + i * (size + gap);
    const broken = i >= total - lost;
    const body = broken
      ? `<path d="${HEART_LEFT}" transform="translate(-0.9 0)" fill="${C.lost}"/>
         <path d="${HEART_RIGHT}" transform="translate(0.9 0)" fill="${C.lost}"/>`
      : `<path d="${HEART}" fill="${C.danger}"/>
         <path d="M5.6 8.6a2.6 2.6 0 0 1 2.3-2.2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
    return `<g transform="translate(${tx} ${y}) scale(${s})" stroke="${C.ink}" stroke-width="${3.5 / s}" stroke-linejoin="round">${body}</g>`;
  }).join('\n  ');
}

const font = (await readFile(FONT)).toString('base64');
const TITLE = { x: 452, y: 205, size: 136 };

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="title desc">
  <title id="title">HANGMAN</title>
  <desc id="desc">O jogo da forca em estilo arcade: uma forca de madeira numa tela de TV de tubo, o título listrado em verde e uma fileira de corações.</desc>
  <defs>
    <style>
      @font-face {
        font-family: 'Rubik';
        font-weight: 300 900;
        src: url(data:font/woff2;base64,${font}) format('woff2');
      }
      text { font-family: 'Rubik', 'Arial Black', sans-serif; }
    </style>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="12" cy="12" r="1.6" fill="${C.green300}"/>
    </pattern>
    <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1.2" fill="${C.scan}"/>
    </pattern>
    <pattern id="stripes" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="22" height="22" fill="${C.green400}"/>
      <rect width="11" height="22" fill="${C.green300}"/>
    </pattern>
    <filter id="figure-shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="3" stdDeviation="0" flood-color="${C.green300}" flood-opacity="1"/>
    </filter>
    <clipPath id="card"><rect x="16" y="16" width="${W - 32}" height="${H - 48}" rx="36"/></clipPath>
  </defs>

  <rect x="16" y="28" width="${W - 32}" height="${H - 48}" rx="36" fill="${C.ink}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 48}" rx="36" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 48}" fill="url(#dots)" clip-path="url(#card)" opacity="0.7"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 48}" rx="36" fill="none" stroke="${C.ink}" stroke-width="6"/>
  ${crt(72, 52, 316)}

  <g font-size="${TITLE.size}" font-weight="900" letter-spacing="2">
    ${[9, 6, 3].map((d) => `<text x="${TITLE.x + d}" y="${TITLE.y + d}" fill="${C.ink}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round">HANGMAN</text>`).join('\n    ')}
    <text x="${TITLE.x}" y="${TITLE.y}" fill="url(#stripes)" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round" paint-order="stroke">HANGMAN</text>
  </g>
  <text x="${TITLE.x + 4}" y="${TITLE.y + 70}" font-size="38" font-weight="800" fill="${C.ink}">O jogo da forca, em estilo arcade</text>
  ${hearts(TITLE.x + 6, TITLE.y + 104, 42, 7, 2)}
</svg>
`;

await mkdir('docs', { recursive: true });
await writeFile(OUT, svg);
console.log(`${OUT} (${Math.round(svg.length / 1024)} KB)`);
