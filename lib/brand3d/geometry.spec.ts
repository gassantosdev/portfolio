// @vitest-environment jsdom
import { Box3, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { createMarkGeometries } from "@/lib/brand3d/geometry";

const size = (box: Box3) => box.getSize(new Vector3());

describe("createMarkGeometries", () => {
  const { product, code } = createMarkGeometries();
  const boxes = [product, code].map((geometry) => {
    geometry.computeBoundingBox();
    return geometry.boundingBox!;
  });

  it("dá espessura às duas partes", () => {
    for (const box of boxes) expect(size(box).z).toBeGreaterThan(10);
  });

  it("mantém a proporção e a posição do SVG", () => {
    const union = boxes[0].clone().union(boxes[1]);
    // Os traços ocupam o viewBox inteiro, 314 x 158.
    expect(size(union).x).toBeCloseTo(314, -0.5);
    expect(size(union).y).toBeCloseTo(158, -0.5);
    expect(union.getCenter(new Vector3()).length()).toBeLessThan(1.5);
    // O produto fica à esquerda e o código à direita.
    expect(boxes[0].min.x).toBeLessThan(boxes[1].min.x);
  });

  it("não deixa pontos quase repetidos no contorno, que viram pontas no chanfro", () => {
    for (const geometry of [product, code]) {
      for (const shape of [geometry.parameters.shapes].flat()) {
        const points = shape.getPoints();
        const gaps = points.map((point, index) => point.distanceTo(points[(index + 1) % points.length]));
        expect(Math.min(...gaps)).toBeGreaterThan(0.1);
      }
    }
  });

  it("espalha o gradiente do código na direção do SVG", () => {
    const uv = code.getAttribute("uv");
    const position = code.getAttribute("position");
    let [lowest, highest] = [0, 0];
    for (let index = 1; index < uv.count; index++) {
      if (uv.getX(index) < uv.getX(lowest)) lowest = index;
      if (uv.getX(index) > uv.getX(highest)) highest = index;
    }
    expect(position.getX(lowest)).toBeLessThan(position.getX(highest));
    // No SVG o gradiente desce; com o eixo y para cima, o fim fica abaixo do começo.
    expect(position.getY(lowest)).toBeGreaterThan(position.getY(highest));
  });
});
