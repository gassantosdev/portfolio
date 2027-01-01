/** Os tokens da marca são cores `#rrggbb`. */
const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

/** Pinta uma fileira de pixels RGBA com o gradiente de três cores do traço do código. */
export function paintGradient(pixels: Uint8Array, colors: [string, string, string]) {
  const [start, middle, end] = colors.map(channels);
  const count = pixels.length / 4;

  for (let index = 0; index < count; index++) {
    const at = (index / (count - 1)) * 2;
    const [from, to, mix] = at <= 1 ? [start, middle, at] : [middle, end, at - 1];
    const color = from.map((value, channel) => Math.round(value + (to[channel] - value) * mix));
    pixels.set([...color, 255], index * 4);
  }
}
