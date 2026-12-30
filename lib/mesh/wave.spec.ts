import { describe, expect, it } from "vitest";
import { MESH_SPACING, meshOffset } from "@/lib/mesh/wave";

const points = Array.from({ length: 400 }, (_, index) => ({
  x: (index % 20) * 47,
  y: Math.floor(index / 20) * 41,
  time: index * 137,
}));

describe("onda da malha", () => {
  const length = ({ dx, dy }: { dx: number; dy: number }) => Math.hypot(dx, dy);

  it("nunca desloca mais de 6 px, e se move", () => {
    const lengths = points.map(({ x, y, time }) => length(meshOffset(x, y, time)));

    expect(Math.max(...lengths)).toBeLessThanOrEqual(6);
    expect(Math.max(...lengths)).toBeGreaterThan(3);
  });

  it("dá o mesmo resultado no mesmo instante", () => {
    expect(meshOffset(120, 80, 4_321)).toEqual(meshOffset(120, 80, 4_321));
  });

  it("move pontos vizinhos quase juntos", () => {
    for (const { x, y, time } of points) {
      const here = meshOffset(x, y, time);
      for (const [nextX, nextY] of [[x + MESH_SPACING, y], [x, y + MESH_SPACING]]) {
        const near = meshOffset(nextX, nextY, time);
        expect(Math.hypot(near.dx - here.dx, near.dy - here.dy)).toBeLessThan(2);
      }
    }
  });

  it("repete o ciclo entre 8 e 12 s, sem saltos", () => {
    const start = meshOffset(100, 100, 0);
    const cycle = meshOffset(100, 100, 10_000);
    const frame = meshOffset(100, 100, 16);

    expect(cycle.dx).toBeCloseTo(start.dx);
    expect(cycle.dy).toBeCloseTo(start.dy);
    expect(Math.hypot(frame.dx - start.dx, frame.dy - start.dy)).toBeLessThan(0.1);
  });
});
