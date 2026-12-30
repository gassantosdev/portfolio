import { drawMesh } from "@/lib/mesh/draw";
import { subscribeToTheme } from "@/lib/theme";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const MAX_PIXEL_RATIO = 2;

/** Desenha e anima a malha no canvas. Devolve a função que para tudo. */
export function animateMesh(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};

  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  const readColor = () => getComputedStyle(canvas).getPropertyValue("--color-mesh").trim();
  let color = readColor();
  let isOnScreen = false;
  let frameId: number | null = null;
  let lastTimestamp: number | null = null;
  // Só conta o tempo animado: depois de uma pausa, a onda continua de onde parou.
  let elapsed = 0;

  const draw = () =>
    drawMesh(context, { width: canvas.clientWidth, height: canvas.clientHeight, time: elapsed, color });

  const tick = (timestamp: number) => {
    elapsed += lastTimestamp === null ? 0 : timestamp - lastTimestamp;
    lastTimestamp = timestamp;
    draw();
    frameId = requestAnimationFrame(tick);
  };

  const stop = () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
    lastTimestamp = null;
  };

  const update = () => {
    const shouldRun = isOnScreen && !reducedMotion.matches && document.visibilityState === "visible";
    if (!shouldRun) stop();
    else if (frameId === null) frameId = requestAnimationFrame(tick);
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  };

  const sizeObserver = new ResizeObserver(resize);
  const screenObserver = new IntersectionObserver((entries) => {
    isOnScreen = entries.some((entry) => entry.isIntersecting);
    update();
  });
  const unsubscribeFromTheme = subscribeToTheme(() => {
    color = readColor();
    draw();
  });

  resize();
  sizeObserver.observe(canvas);
  screenObserver.observe(canvas);
  reducedMotion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);

  return () => {
    stop();
    sizeObserver.disconnect();
    screenObserver.disconnect();
    unsubscribeFromTheme();
    reducedMotion.removeEventListener("change", update);
    document.removeEventListener("visibilitychange", update);
  };
}
