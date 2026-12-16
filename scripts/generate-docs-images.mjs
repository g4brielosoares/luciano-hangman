// Gera as imagens do README (rode com `npm run docs:images`): a capa (docs/cover.svg) e as
// capturas de tela (docs/screenshot-*.png). Faz o build, serve com o preview do Vite numa
// porta própria e fotografa o jogo de verdade no Chromium do Playwright, numa partida montada
// no localStorage. A tela de TV da capa é a do jogo, com os mesmos efeitos.
import { chromium, devices } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build, preview } from 'vite';

const PORT = 4179;
const URL = `http://localhost:${PORT}/`;
const FONT = 'node_modules/@fontsource-variable/rubik/files/rubik-latin-wght-normal.woff2';

/** Partida salva: "MESA" no Médio (8 tentativas), com M e E certas e `wrong` erradas. */
function save(wrong) {
  return JSON.stringify({
    version: 1,
    records: {
      easy: { best: 0, streak: 0 },
      medium: { best: 0, streak: 0 },
      hard: { best: 0, streak: 0 },
    },
    settings: { locale: 'pt-BR', difficulty: 'medium', volume: 0, muted: true, lucianoMode: false },
    activeSession: {
      language: 'pt',
      difficulty: 'medium',
      hintCents: 100,
      streak: 0,
      best: 0,
      round: {
        word: 'MESA',
        key: 'MESA',
        attempts: 8,
        guessed: ['Q', 'W', 'E', ...wrong, 'M'],
        hinted: [],
        forfeited: false,
      },
    },
  });
}

/** Abre o jogo com a partida salva e espera o desenho assentar. */
async function openGame(browser, options, wrong) {
  const context = await browser.newContext({ ...options, reducedMotion: 'reduce' });
  await context.addInitScript((data) => {
    if (!sessionStorage.getItem('docs-images')) {
      localStorage.setItem('hangman:v1', data);
      sessionStorage.setItem('docs-images', '1');
    }
  }, save(wrong));
  const page = await context.newPage();
  await page.goto(URL);
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  await page.locator('.crt').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  return { context, page };
}

async function screenshots(browser) {
  const shots = [
    ['docs/screenshot-desktop.png', { viewport: { width: 1280, height: 760 } }],
    ['docs/screenshot-mobile.png', { ...devices['Pixel 7'], deviceScaleFactor: 2 }],
  ];
  for (const [path, options] of shots) {
    const { context, page } = await openGame(browser, options, ['Z', 'X']);
    await page.screenshot({ path });
    await context.close();
    console.log(path);
  }
}

/** Só a tela de TV, com a sombra, em PNG transparente. */
async function captureScreen(browser) {
  const { context, page } = await openGame(browser, { viewport: { width: 1280, height: 760 } }, [
    'Z',
    'X',
    'Y',
    'K',
  ]);
  await page.addStyleTag({
    content: `
      html, body, body * { background: transparent !important; }
      body::before, body::after, body *::before, body *::after { visibility: hidden !important; }
      body * { visibility: hidden !important; }
      .crt, .crt * { visibility: visible !important; }
      .crt .glass { background-color: var(--color-surface-sunken) !important; }
      .crt .glass::before, .crt .glass::after { visibility: visible !important; }
    `,
  });
  const box = await page.locator('.crt').boundingBox();
  // Folga para a sombra dura que fica embaixo do tubo.
  const pad = 12;
  const png = await page.screenshot({
    omitBackground: true,
    clip: {
      x: box.x - pad,
      y: box.y - pad,
      width: box.width + pad * 2,
      height: box.height + pad * 2,
    },
  });
  await context.close();
  return { png, size: box.width, pad };
}

// ── Capa ─────────────────────────────────────────────────────────────────────

// Mesma paleta de src/styles/tokens.css.
const C = {
  bg: '#f2fcf5',
  green300: '#86e5a9',
  green400: '#54d98a',
  ink: '#0d2618',
  danger: '#ff5c5c',
  lost: '#c9d3cd',
};

// Coração (src/ui/Hearts.svelte), num quadro de 24 × 22.
const HEART =
  'M12 20.5C7 17 2.5 13.5 2.5 8.5A4.75 4.75 0 0 1 12 6.4A4.75 4.75 0 0 1 21.5 8.5C21.5 13.5 17 17 12 20.5Z';
const HEART_LEFT =
  'M12 20.5C7 17 2.5 13.5 2.5 8.5A4.75 4.75 0 0 1 12 6.4L13.2 10 10.8 13.2 13 16.4Z';
const HEART_RIGHT =
  'M12 6.4A4.75 4.75 0 0 1 21.5 8.5C21.5 13.5 17 17 12 20.5L13 16.4 10.8 13.2 13.2 10Z';

const W = 1280;
const H = 440;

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

async function cover(browser) {
  const screen = await captureScreen(browser);
  const font = (await readFile(FONT)).toString('base64');
  const TITLE = { x: 452, y: 205, size: 136 };
  /** Lado da tela de TV na capa. */
  const SIZE = 316;
  const k = SIZE / screen.size;
  const pad = screen.pad * k;
  const side = SIZE + pad * 2;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="title desc">
  <title id="title">HANGMAN</title>
  <desc id="desc">O jogo da forca: uma forca de madeira numa tela de TV de tubo, o título listrado em verde e uma fileira de corações.</desc>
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
    <pattern id="stripes" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="22" height="22" fill="${C.green400}"/>
      <rect width="11" height="22" fill="${C.green300}"/>
    </pattern>
    <clipPath id="card"><rect x="16" y="16" width="${W - 32}" height="${H - 48}" rx="36"/></clipPath>
  </defs>

  <rect x="16" y="28" width="${W - 32}" height="${H - 48}" rx="36" fill="${C.ink}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 48}" rx="36" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 48}" fill="url(#dots)" clip-path="url(#card)" opacity="0.7"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 48}" rx="36" fill="none" stroke="${C.ink}" stroke-width="6"/>
  <image x="${72 - pad}" y="${52 - pad}" width="${side}" height="${side}" href="data:image/png;base64,${screen.png.toString('base64')}"/>

  <g font-size="${TITLE.size}" font-weight="900" letter-spacing="2">
    ${[9, 6, 3].map((d) => `<text x="${TITLE.x + d}" y="${TITLE.y + d}" fill="${C.ink}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round">HANGMAN</text>`).join('\n    ')}
    <text x="${TITLE.x}" y="${TITLE.y}" fill="url(#stripes)" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round" paint-order="stroke">HANGMAN</text>
  </g>
  <text x="${TITLE.x + 4}" y="${TITLE.y + 70}" font-size="38" font-weight="800" fill="${C.ink}">O jogo da forca</text>
  ${hearts(TITLE.x + 6, TITLE.y + 104, 42, 8, 6)}
</svg>
`;

  await writeFile('docs/cover.svg', svg);
  console.log(`docs/cover.svg (${Math.round(svg.length / 1024)} KB)`);
}

// ── Execução ─────────────────────────────────────────────────────────────────

await build({ logLevel: 'warn' });
const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'warn' });
const browser = await chromium.launch();
try {
  await mkdir('docs', { recursive: true });
  await screenshots(browser);
  await cover(browser);
} finally {
  await browser.close();
  await server.close();
}
