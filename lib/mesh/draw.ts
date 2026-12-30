import { MESH_SPACING, meshOffset } from "@/lib/mesh/wave";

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

/** Desenha as linhas em cor cheia: a opacidade e o desaparecimento nas bordas vêm do CSS. */
export function drawMesh(context: CanvasRenderingContext2D, frame: MeshFrame) {
  const { width, height, time, color } = frame;
  if (width === 0 || height === 0) return;

  const columns = steps(width);
  const rows = steps(height);

  context.clearRect(0, 0, width, height);
  context.beginPath();
  for (const x of columns) traceLine(context, rows.map((y) => [x, y]), time);
  for (const y of rows) traceLine(context, columns.map((x) => [x, y]), time);
  context.strokeStyle = color;
  context.lineWidth = 1;
  context.stroke();
}
