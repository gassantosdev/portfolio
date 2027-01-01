const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Espera usada onde não há `requestIdleCallback`. */
const IDLE_FALLBACK_MS = 200;

function hasWebGl() {
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
}

function canShow3d() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches || connection?.saveData) return false;
  return "IntersectionObserver" in window && hasWebGl();
}

function whenIdle(callback: () => void) {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback);
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(callback, IDLE_FALLBACK_MS);
  return () => clearTimeout(id);
}

/**
 * Baixa o 3D quando a marca está na tela e a página fica ociosa.
 * `onChange` diz se a peça está desenhada. Devolve a função que desfaz tudo.
 */
export function loadMark3d(canvas: HTMLCanvasElement, onChange: (isShown: boolean) => void): () => void {
  if (!canShow3d()) return () => {};

  let isCancelled = false;
  let cancelIdle = () => {};
  let dispose = () => {};

  const load = async () => {
    try {
      const { showMark } = await import("@/lib/brand3d/scene");
      if (isCancelled) return;
      dispose = showMark(canvas, onChange);
    } catch {
      // Falha ao baixar ou ao criar a cena: o SVG continua no lugar, sem erro para o visitante.
    }
  };

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    cancelIdle = whenIdle(load);
  });
  observer.observe(canvas);

  return () => {
    isCancelled = true;
    observer.disconnect();
    cancelIdle();
    dispose();
  };
}
