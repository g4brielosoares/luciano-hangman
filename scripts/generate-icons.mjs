// Gera public/favicon.svg (só o rosto rindo do modo Luciano Hang, sem fundo) e, a partir
// dele, os ícones PNG do PWA (rode com `npm run icons`).
// Usa o Chromium do Playwright para reduzir a imagem e rasterizar o SVG com fidelidade.
import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const FACE = 'src/assets/luciano/laugh.webp';
const FAVICON = 'public/favicon.svg';
/** Lado, em pixels, do rosto embutido no favicon: o bastante para o ícone de 512. */
const FACE_SIZE = 256;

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

const browser = await chromium.launch();
const page = await browser.newPage();

/** Reduz o rosto para FACE_SIZE e devolve como data URL WebP, para o favicon ficar leve. */
async function faceDataUrl() {
  const source = `data:image/webp;base64,${(await readFile(FACE)).toString('base64')}`;
  return page.evaluate(
    async ({ source, size }) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const context = canvas.getContext('2d');
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, size, size);
      return canvas.toDataURL('image/webp', 0.9);
    },
    { source, size: FACE_SIZE },
  );
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <image href="${await faceDataUrl()}" width="64" height="64"/>
</svg>
`;
await writeFile(FAVICON, svg);
console.log(`${FAVICON} (${Math.round(svg.length / 1024)} KB)`);

const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
await mkdir(OUT, { recursive: true });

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
