import { drawMesh } from "@/lib/mesh/draw";
import { subscribeToTheme } from "@/lib/theme";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Tela pequena: a malha fica parada, para poupar processador e bateria. */
const COMPACT_QUERY = "(width < 1024px)";
const MAX_PIXEL_RATIO = 2;
const COMPACT_PIXEL_RATIO = 1.5;
const FRAME_MS = 1_000 / 30;
/** Os quadros da tela não caem em múltiplos exatos: aceita um pouco antes. */
const FRAME_TOLERANCE_MS = 2;

/** Desenha e anima a malha no canvas. Devolve a função que para tudo. */
export function animateMesh(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext("2d");
  // Sem o observador, não há como saber se a malha está na tela: a página segue sem ela.
  if (!context || !("IntersectionObserver" in window)) return () => {};

  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  const compact = window.matchMedia(COMPACT_QUERY);
  const readColor = () => getComputedStyle(canvas).getPropertyValue("--color-mesh").trim();
  let color = readColor();
  let isOnScreen = false;
  let frameId: number | null = null;
  let lastTimestamp: number | null = null;
  // Só conta o tempo animado: depois de uma pausa, a onda continua de onde parou.
  let elapsed = 0;

  const draw = () =>
    drawMesh(context, { width: canvas.clientWidth, height: canvas.clientHeight, time: elapsed, color });

  // Fora da tela não desenha nada: o desenho acontece quando ela aparece.
  const drawIfOnScreen = () => {
    if (isOnScreen) draw();
  };

  const tick = (timestamp: number) => {
    frameId = requestAnimationFrame(tick);
    const sinceLast = lastTimestamp === null ? FRAME_MS : timestamp - lastTimestamp;
    if (sinceLast < FRAME_MS - FRAME_TOLERANCE_MS) return;

    elapsed += lastTimestamp === null ? 0 : sinceLast;
    lastTimestamp = timestamp;
    draw();
  };

  const stop = () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
    lastTimestamp = null;
  };

  const update = () => {
    const isStill = reducedMotion.matches || compact.matches;
    const shouldRun = isOnScreen && !isStill && document.visibilityState === "visible";
    if (!shouldRun) stop();
    else if (frameId === null) frameId = requestAnimationFrame(tick);
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, compact.matches ? COMPACT_PIXEL_RATIO : MAX_PIXEL_RATIO);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawIfOnScreen();
  };

  const sizeObserver = new ResizeObserver(resize);
  const screenObserver = new IntersectionObserver((entries) => {
    isOnScreen = entries.some((entry) => entry.isIntersecting);
    drawIfOnScreen();
    update();
  });
  const unsubscribeFromTheme = subscribeToTheme(() => {
    color = readColor();
    drawIfOnScreen();
  });

  resize();
  sizeObserver.observe(canvas);
  screenObserver.observe(canvas);
  reducedMotion.addEventListener("change", update);
  compact.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);

  return () => {
    stop();
    sizeObserver.disconnect();
    screenObserver.disconnect();
    unsubscribeFromTheme();
    reducedMotion.removeEventListener("change", update);
    compact.removeEventListener("change", update);
    document.removeEventListener("visibilitychange", update);
  };
}
