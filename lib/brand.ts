/**
 * O símbolo da marca e as cores para as imagens geradas, que não alcançam o CSS.
 * As cores repetem o tema claro de app/globals.css.
 */
export const brandColors = {
  "bg-primary": "#ffffff",
  "text-primary": "#0a1030",
  "text-secondary": "#505a85",
  "brand-product": "#0a1030",
  "brand-code-start": "#12d6e8",
  "brand-code-middle": "#3d8bff",
  "brand-code-end": "#7a3df5",
};

export const brandMark = {
  viewBox: "-7 21 314 158",
  gradient: { x1: 90, y1: 70, x2: 290, y2: 165 },
  product:
    "M101.59 133.91A45 45 0 1 1 105.44 69.89A17 17 0 0 0 130.71 47.14A79 79 0 1 0 128.93 154.78Z",
  code: "M134.79 147.94L192.23 72.70A45 45 0 1 1 194.56 130.11A17 17 0 0 0 169.29 152.86A79 79 0 1 0 165.21 52.06L134.72 92H88.12A18 18 0 1 0 88.12 108H122.51L107.77 127.30Z",
};

/** O símbolo como SVG do tema claro, para usar em `<img>`. */
export function brandMarkDataUri() {
  const { viewBox, gradient, product, code } = brandMark;
  const { x1, y1, x2, y2 } = gradient;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><defs><linearGradient id="code" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${brandColors["brand-code-start"]}"/><stop offset=".5" stop-color="${brandColors["brand-code-middle"]}"/><stop offset="1" stop-color="${brandColors["brand-code-end"]}"/></linearGradient></defs><path fill="${brandColors["brand-product"]}" d="${product}"/><path fill="url(#code)" d="${code}"/></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
