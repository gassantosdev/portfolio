import { describe, expect, it } from "vitest";
import { approach, pointerTilt, SWAY_PERIOD_MS, swayRotation } from "@/lib/brand3d/motion";

const degrees = (radians: number) => (radians * 180) / Math.PI;
const area = { left: 0, top: 0, width: 1000, height: 600 };
const center = { x: 500, y: 400 };

describe("balanço", () => {
  const times = Array.from({ length: 801 }, (_, index) => index * 10);

  it("fica dentro de 12 graus e chega perto deles", () => {
    const angles = times.map((time) => degrees(swayRotation(time).y));

    expect(Math.max(...angles)).toBeCloseTo(12);
    expect(Math.min(...angles)).toBeCloseTo(-12);
  });

  it("começa de frente, como o SVG, e repete a cada 8 s sem salto", () => {
    expect(SWAY_PERIOD_MS).toBe(8_000);
    expect(swayRotation(0)).toEqual({ x: 0, y: 0 });
    for (const time of times) {
      expect(swayRotation(time + SWAY_PERIOD_MS).y).toBeCloseTo(swayRotation(time).y);
      expect(Math.abs(degrees(swayRotation(time + 10).y - swayRotation(time).y))).toBeLessThan(0.2);
    }
  });
});

describe("inclinação na direção do ponteiro", () => {
  it("é oposta à esquerda e à direita, e em cima e embaixo", () => {
    const left = pointerTilt({ x: 100, y: center.y }, center, area);
    const right = pointerTilt({ x: 900, y: center.y }, center, area);

    // Giro negativo em y vira a face para a esquerda; negativo em x, para cima.
    expect(left.y).toBeLessThan(0);
    expect(right.y).toBeCloseTo(-left.y);
    expect(pointerTilt({ x: center.x, y: 100 }, center, area).x).toBeLessThan(0);
    expect(pointerTilt({ x: center.x, y: 600 }, center, area).x).toBeGreaterThan(0);
  });

  it("não passa de 20 graus no total, nem com o ponteiro longe", () => {
    for (const point of [{ x: -5_000, y: -5_000 }, { x: 5_000, y: 5_000 }, { x: 1000, y: 400 }]) {
      const { x, y } = pointerTilt(point, center, area);
      expect(degrees(Math.hypot(x, y))).toBeLessThanOrEqual(20.0001);
    }
    expect(degrees(pointerTilt({ x: 5_000, y: center.y }, center, area).y)).toBeCloseTo(20);
  });
});

describe("atraso suave", () => {
  it("anda em direção ao alvo sem passar dele", () => {
    const next = approach({ x: 0, y: 0 }, { x: 1, y: -1 }, 33);

    expect(next.x).toBeGreaterThan(0);
    expect(next.x).toBeLessThan(0.5);
    expect(next.y).toBeCloseTo(-next.x);
    expect(approach(next, { x: 1, y: -1 }, 5_000).x).toBeCloseTo(1);
  });
});
