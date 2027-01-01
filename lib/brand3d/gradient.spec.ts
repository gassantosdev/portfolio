import { describe, expect, it } from "vitest";
import { paintGradient } from "@/lib/brand3d/gradient";

describe("paintGradient", () => {
  it("vai da primeira cor à última, passando pela do meio", () => {
    const pixels = new Uint8Array(5 * 4);

    paintGradient(pixels, ["#000000", "#ff0000", "#0000ff"]);

    expect([...pixels.slice(0, 4)]).toEqual([0, 0, 0, 255]);
    expect([...pixels.slice(8, 12)]).toEqual([255, 0, 0, 255]);
    expect([...pixels.slice(16, 20)]).toEqual([0, 0, 255, 255]);
  });
});
