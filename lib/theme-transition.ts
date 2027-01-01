const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Menor raio da mancha em relação à largura do desenho de app/theme-ink.css. */
const STAIN_MIN_RADIUS = 0.4;

/** Deixa no <html> o centro do botão e o tamanho que cobre o canto mais distante. */
function placeStain(origin: Element) {
  const { left, top, width, height } = origin.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const { style } = document.documentElement;

  style.setProperty("--ink-x", `${x}px`);
  style.setProperty("--ink-y", `${y}px`);
  style.setProperty("--ink-size", `${Math.ceil(reach / STAIN_MIN_RADIUS)}px`);
}

/** Roda `update` com a mancha saindo de `origin` ou, quando não dá para animar, na hora. */
export function revealWithInk(update: () => void, origin: Element) {
  if (!("startViewTransition" in document) || window.matchMedia(REDUCED_MOTION_QUERY).matches) {
    update();
    return;
  }

  try {
    placeStain(origin);
    // `ready` rejeita quando a animação é pulada; o `update` roda do mesmo jeito.
    document.startViewTransition(update).ready.catch(() => {});
  } catch {
    update();
  }
}
