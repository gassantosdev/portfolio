/** Giro da peça em radianos: `x` vira para cima e para baixo, `y` para os lados. */
export interface IRotation {
  x: number;
  y: number;
}

interface IPoint {
  x: number;
  y: number;
}

export const SWAY_PERIOD_MS = 8_000;
const SWAY_ANGLE = (12 * Math.PI) / 180;
const TILT_ANGLE = (20 * Math.PI) / 180;
/** Tempo em que a peça percorre cerca de 63% do caminho até o alvo. */
const DELAY_MS = 180;

/** Balanço de um lado ao outro, que começa de frente. */
export function swayRotation(elapsed: number): IRotation {
  return { x: 0, y: SWAY_ANGLE * Math.sin((2 * Math.PI * elapsed) / SWAY_PERIOD_MS) };
}

/**
 * Inclina a face na direção do ponteiro. A distância até a marca é medida contra metade
 * da hero, e o total nunca passa de 20 graus, nem na diagonal.
 */
export function pointerTilt(
  pointer: IPoint,
  markCenter: IPoint,
  area: { width: number; height: number },
): IRotation {
  const across = (pointer.x - markCenter.x) / (area.width / 2 || 1);
  const down = (pointer.y - markCenter.y) / (area.height / 2 || 1);
  const scale = TILT_ANGLE / Math.max(1, Math.hypot(across, down));
  return { x: down * scale, y: across * scale };
}

/** Um passo em direção ao alvo, igual em qualquer taxa de quadros. */
export function approach(current: IRotation, target: IRotation, elapsed: number): IRotation {
  const share = 1 - Math.exp(-elapsed / DELAY_MS);
  return {
    x: current.x + (target.x - current.x) * share,
    y: current.y + (target.y - current.y) * share,
  };
}
