import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { brandColors, brandMarkDataUri } from "@/lib/brand";
import Icon, * as icon from "./icon";
import { metadata } from "./layout";
import OgImage, * as ogImage from "./opengraph-image";

vi.mock("next/font/google", () => ({
  Sora: () => ({ variable: "" }),
  Hanken_Grotesk: () => ({ variable: "" }),
}));

const css = readFileSync(fileURLToPath(new URL("./globals.css", import.meta.url)), "utf8");
const alt = "Gleydson Santos — Sistemas, integrações e IA para empresas.";

/** Largura e altura ficam no cabeçalho IHDR do PNG. */
async function pngSize(response: Response) {
  const bytes = new DataView(await response.arrayBuffer());
  return { width: bytes.getUint32(16), height: bytes.getUint32(20) };
}

describe("ícone e imagem de compartilhamento", () => {
  it.each([
    ["ícone", Icon, icon, { width: 32, height: 32 }],
    ["imagem de compartilhamento", OgImage, ogImage, { width: 1200, height: 630 }],
  ])("%s responde PNG no tamanho de hoje", async (_name, render, route, size) => {
    const response = render();

    expect(route.size).toEqual(size);
    expect(route.contentType).toBe("image/png");
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(await pngSize(response)).toEqual(size);
  });

  it("o texto alternativo acompanha a imagem", () => {
    expect(ogImage.alt).toBe(alt);
    expect(metadata.openGraph?.images).toEqual([
      { url: "/opengraph-image", width: 1200, height: 630, alt },
    ]);
  });

  it("usa o símbolo do design", () => {
    const svg = decodeURIComponent(brandMarkDataUri());

    expect(svg).toContain('viewBox="-7 21 314 158"');
    expect(svg).toContain("M101.59 133.91A45 45 0 1 1 105.44 69.89");
    expect(svg).toContain("M134.79 147.94L192.23 72.70A45 45 0 1 1 194.56 130.11");
  });

  it.each(Object.entries(brandColors))("a cor %s é a do tema claro", (token, color) => {
    const light = css.slice(css.indexOf("@theme static"), css.indexOf("}", css.indexOf("@theme")));

    expect(light).toContain(`--color-${token}: ${color};`);
  });
});
