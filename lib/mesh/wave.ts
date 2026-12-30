/** Contas da malha, sem desenho. */

export const MESH_SPACING = 16;

const CYCLE_MS = 10_000;
// O deslocamento máximo é a hipotenusa das duas amplitudes: menos de 6 px.
const AMPLITUDE_X = 3;
const AMPLITUDE_Y = 5;
const WAVELENGTH_X = 320;
const WAVELENGTH_Y = 480;

export function meshOffset(x: number, y: number, time: number): { dx: number; dy: number } {
  const turns = x / WAVELENGTH_X + y / WAVELENGTH_Y + time / CYCLE_MS;
  const phase = turns * 2 * Math.PI;

  return { dx: AMPLITUDE_X * Math.sin(phase), dy: AMPLITUDE_Y * Math.sin(phase + 1.3) };
}
