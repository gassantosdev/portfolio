/** Contas da malha da hero, sem desenho. */

export const MESH_SPACING = 16;

const EDGE_OPACITY = 0.35;
/** Em tela estreita o texto passa por cima da malha inteira: metade da opacidade. */
const COMPACT_EDGE_OPACITY = EDGE_OPACITY / 2;
const COMPACT_BELOW = 1024;
/** Fração da altura a partir da qual a malha começa a sumir. */
const FADE_START = 0.55;

const CYCLE_MS = 10_000;
// O deslocamento máximo é a hipotenusa das duas amplitudes: menos de 6 px.
const AMPLITUDE_X = 3;
const AMPLITUDE_Y = 5;
const WAVELENGTH_X = 320;
const WAVELENGTH_Y = 480;

/** `x` e `width` são medidos na seção inteira: do meio para a esquerda, zero. */
export function meshOpacity(x: number, width: number): number {
  const half = width / 2;
  const distance = Math.min(Math.max((x - half) / half, 0), 1);
  const edge = width < COMPACT_BELOW ? COMPACT_EDGE_OPACITY : EDGE_OPACITY;

  return edge * distance * distance;
}

/** Fator de 1 a 0 que apaga a malha perto do fim da seção. */
export function meshFade(y: number, height: number): number {
  const progress = Math.min(Math.max((y / height - FADE_START) / (1 - FADE_START), 0), 1);

  return 1 - progress * progress * (3 - 2 * progress);
}

export function meshOffset(x: number, y: number, time: number): { dx: number; dy: number } {
  const turns = x / WAVELENGTH_X + y / WAVELENGTH_Y + time / CYCLE_MS;
  const phase = turns * 2 * Math.PI;

  return { dx: AMPLITUDE_X * Math.sin(phase), dy: AMPLITUDE_Y * Math.sin(phase + 1.3) };
}
