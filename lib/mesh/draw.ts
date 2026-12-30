import { MESH_SPACING, meshFade, meshOffset, meshOpacity } from "@/lib/mesh/wave";

/** Pontos em que as funções de opacidade são amostradas para montar os degradês. */
const GRADIENT_STEPS = 12;

export type MeshFrame = { width: number; height: number; time: number; color: string };

function traceLine(context: CanvasRenderingContext2D, points: [number, number][], time: number) {
  points.forEach(([x, y], index) => {
    const { dx, dy } = meshOffset(x, y, time);
    if (index === 0) context.moveTo(x + dx, y + dy);
    else context.lineTo(x + dx, y + dy);
  });
}

// Passa um espaçamento de cada borda, para a onda não abrir falhas.
function steps(length: number) {
  const count = Math.ceil(length / MESH_SPACING) + 3;
  return Array.from({ length: count }, (_, index) => (index - 1) * MESH_SPACING);
}

/** Apaga o desenho na proporção dada por `alphaAt`, ao longo do degradê. */
function applyMask(
  context: CanvasRenderingContext2D,
  { width, height }: MeshFrame,
  gradient: CanvasGradient,
  alphaAt: (progress: number) => number,
) {
  for (let step = 0; step <= GRADIENT_STEPS; step += 1) {
    const progress = step / GRADIENT_STEPS;
    gradient.addColorStop(progress, `rgba(0, 0, 0, ${alphaAt(progress)})`);
  }
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
}

/** O canvas cobre a metade direita da seção, que tem o dobro da largura dele. */
export function drawMesh(context: CanvasRenderingContext2D, frame: MeshFrame) {
  const { width, height, time, color } = frame;
  if (width === 0 || height === 0) return;

  const columns = steps(width);
  const rows = steps(height);

  context.globalCompositeOperation = "source-over";
  context.clearRect(0, 0, width, height);
  context.beginPath();
  for (const x of columns) traceLine(context, rows.map((y) => [x, y]), time);
  for (const y of rows) traceLine(context, columns.map((x) => [x, y]), time);
  context.strokeStyle = color;
  context.lineWidth = 1;
  context.stroke();

  context.globalCompositeOperation = "destination-in";
  applyMask(context, frame, context.createLinearGradient(0, 0, width, 0), (progress) =>
    meshOpacity(width + progress * width, width * 2),
  );
  applyMask(context, frame, context.createLinearGradient(0, 0, 0, height), (progress) =>
    meshFade(progress * height, height),
  );
}
