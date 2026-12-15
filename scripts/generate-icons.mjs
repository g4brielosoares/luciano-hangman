// Gera os ícones PNG do PWA a partir de public/favicon.svg (rode com `npm run icons`).
// Usa o Chromium do Playwright para rasterizar o SVG com fidelidade.
import { chromium } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';

const OUT = 'public/icons';
/** Fundo dos ícones cheios: o mesmo da página (--green-50). */
const BACKGROUND = '#f2fcf5';

/**
 * `scale` é a fração do lado ocupada pelo desenho. Os ícones "maskable" deixam o desenho
 * dentro da zona segura (círculo de 80%), porque o sistema pode recortar as bordas.
 */
const ICONS = [
  { file: 'icon-192.png', size: 192, scale: 1, background: 'transparent' },
  { file: 'icon-512.png', size: 512, scale: 1, background: 'transparent' },
  { file: 'maskable-512.png', size: 512, scale: 0.6, background: BACKGROUND },
  { file: 'apple-touch-icon.png', size: 180, scale: 0.8, background: BACKGROUND },
];

const svg = await readFile('public/favicon.svg', 'utf8');
const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();

for (const { file, size, scale, background } of ICONS) {
  const inner = Math.round(size * scale);
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<body style="margin:0;display:grid;place-items:center;width:${size}px;height:${size}px;background:${background}">` +
      `<img src="${dataUrl}" width="${inner}" height="${inner}"></body>`,
  );
  await page.screenshot({ path: `${OUT}/${file}`, omitBackground: background === 'transparent' });
  console.log(`${OUT}/${file}`);
}

await browser.close();
