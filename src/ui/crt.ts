/**
 * Distorção de barril da tela de tubo: o centro fica ampliado e as bordas comprimidas,
 * como no vidro curvo de uma TV antiga.
 *
 * O efeito é um filtro SVG feDisplacementMap. Ele lê um mapa de deslocamento: em cada
 * pixel, o vermelho diz quanto andar em x e o verde quanto andar em y (0,5 = parado).
 */

/**
 * Contorno da tela de tubo num quadrado 100×100: laterais levemente abauladas para fora
 * (curvas, não retas) e cantos arredondados que emendam nelas sem quina. Usado como máscara
 * (recorte) e como borda.
 */
export const CRT_SCREEN_PATH =
  'M16 4Q50 -3 84 4C93 5.9 94.1 7 96 16Q103 50 96 84C94.1 93 93 94.1 84 96' +
  'Q50 103 16 96C7 94.1 5.9 93 4 84Q-3 50 4 16C5.9 7 7 5.9 16 4Z';

/** O mesmo contorno como imagem de máscara CSS. */
export const CRT_SCREEN_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${CRT_SCREEN_PATH}'/></svg>`,
)}")`;

/** Intensidade da curvatura. */
const STRENGTH = 0.11;
/** Resolução do mapa; o navegador interpola entre os pixels. */
const MAP_SIZE = 256;
/** Deslocamento máximo que o mapa consegue representar, em frações do lado da tela. */
export const BARREL_SCALE = 0.12;

/*
 * Baixa definição da imagem, também em frações do lado da tela: o tamanho dos blocos da
 * pixelização, o quanto as franjas de cor se afastam do traço e o desfoque final.
 */
export const PIXEL_SCALE = 1 / 140;
export const FRINGE_SCALE = 1 / 330;
export const BLUR_SCALE = 1 / 800;

let cached: string | null | undefined;

/**
 * Mapa de deslocamento como data URL (gerado uma vez). `null` sem canvas disponível:
 * nesse caso o desenho aparece sem distorção.
 */
export function barrelMap(): string | null {
  if (cached !== undefined) return cached;
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return (cached = null);

  canvas.width = MAP_SIZE;
  canvas.height = MAP_SIZE;
  const image = context.createImageData(MAP_SIZE, MAP_SIZE);
  for (let row = 0; row < MAP_SIZE; row++) {
    for (let col = 0; col < MAP_SIZE; col++) {
      // Coordenadas de -1 a 1, com o centro da tela em 0.
      const x = ((col + 0.5) / MAP_SIZE) * 2 - 1;
      const y = ((row + 0.5) / MAP_SIZE) * 2 - 1;
      // Dentro do círculo central cada ponto busca a imagem mais perto do centro (amplia);
      // o meio de cada borda fica no lugar.
      const factor = (1 + STRENGTH * (x * x + y * y)) / (1 + STRENGTH) - 1;
      // Deslocamento em frações do lado (metade do intervalo de -1 a 1), codificado em 0–255.
      const encode = (offset: number) => Math.round((0.5 + offset / 2 / BARREL_SCALE) * 255);
      const i = (row * MAP_SIZE + col) * 4;
      image.data[i] = encode(x * factor);
      image.data[i + 1] = encode(y * factor);
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return (cached = canvas.toDataURL());
}
