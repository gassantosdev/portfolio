import { approach, pointerTilt, swayRotation, type IRotation } from "@/lib/brand3d/motion";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const FRAME_MS = 1_000 / 30;
/** Os quadros da tela não caem em múltiplos exatos: aceita um pouco antes. */
const FRAME_TOLERANCE_MS = 2;

interface IMarkView {
  draw: (rotation: IRotation) => void;
  /** Diz se a peça está desenhada ou se o SVG deve voltar. */
  onChange: (isShown: boolean) => void;
}

/**
 * Balança a peça e a inclina na direção do mouse, só enquanto ela é vista.
 * `redraw` desenha de novo, se der para ver, e `stop` desliga tudo.
 */
export function animateMark(canvas: HTMLCanvasElement, { draw, onChange }: IMarkView) {
  // A área em que o mouse inclina a peça: a hero inteira.
  const area = canvas.closest("section") ?? canvas;
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  let isOnScreen = false;
  let isLost = false;
  let frameId: number | null = null;
  let lastTimestamp: number | null = null;
  // Só conta o tempo animado: depois de uma pausa, o balanço continua de onde parou.
  let elapsed = 0;
  let rotation = swayRotation(elapsed);
  let tilt: IRotation | null = null;

  const isSeen = () =>
    isOnScreen && !isLost && !reducedMotion.matches && document.visibilityState === "visible";

  const redraw = () => {
    if (!isSeen()) return;
    draw(rotation);
    onChange(true);
  };

  const tick = (timestamp: number) => {
    frameId = requestAnimationFrame(tick);
    const sinceLast = lastTimestamp === null ? FRAME_MS : timestamp - lastTimestamp;
    if (sinceLast < FRAME_MS - FRAME_TOLERANCE_MS) return;

    const step = lastTimestamp === null ? 0 : sinceLast;
    lastTimestamp = timestamp;
    elapsed += step;
    rotation = approach(rotation, tilt ?? swayRotation(elapsed), step);
    draw(rotation);
  };

  const halt = () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
    lastTimestamp = null;
  };

  const update = () => {
    if (!isSeen()) halt();
    else if (frameId === null) frameId = requestAnimationFrame(tick);
  };

  const resume = () => {
    redraw();
    update();
  };

  const handleMotionChange = () => {
    if (reducedMotion.matches) {
      // Ao voltar, a peça recomeça de frente, como o SVG.
      elapsed = 0;
      rotation = swayRotation(elapsed);
      tilt = null;
      onChange(false);
    }
    resume();
  };

  const handleLost = () => {
    isLost = true;
    halt();
    onChange(false);
  };

  // Toque não inclina: arrastar é rolar a página.
  const handleMove = (event: Event) => {
    const { pointerType, clientX, clientY } = event as PointerEvent;
    if (pointerType !== "mouse") return;
    const box = canvas.getBoundingClientRect();
    const center = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    tilt = pointerTilt({ x: clientX, y: clientY }, center, area.getBoundingClientRect());
  };

  const handleLeave = () => {
    tilt = null;
  };

  const screenObserver = new IntersectionObserver((entries) => {
    isOnScreen = entries.some((entry) => entry.isIntersecting);
    resume();
  });
  screenObserver.observe(canvas);
  reducedMotion.addEventListener("change", handleMotionChange);
  document.addEventListener("visibilitychange", resume);
  canvas.addEventListener("webglcontextlost", handleLost);
  area.addEventListener("pointermove", handleMove, { passive: true });
  area.addEventListener("pointerleave", handleLeave);

  const stop = () => {
    halt();
    screenObserver.disconnect();
    reducedMotion.removeEventListener("change", handleMotionChange);
    document.removeEventListener("visibilitychange", resume);
    canvas.removeEventListener("webglcontextlost", handleLost);
    area.removeEventListener("pointermove", handleMove);
    area.removeEventListener("pointerleave", handleLeave);
  };

  return { redraw, stop };
}
