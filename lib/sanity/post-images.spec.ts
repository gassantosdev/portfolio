import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SanityImage } from "@/lib/sanity/types";

const image: SanityImage = { asset: { _ref: "image-abc123-2000x1500-jpg", _type: "reference" } };
const file = "https://cdn.sanity.io/images/projeto-ficticio/production/abc123-2000x1500.jpg";

describe("endereços das imagens dos posts", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "projeto-ficticio");
    vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", undefined);
  });

  it("recorta a listagem, a capa e a imagem social nos tamanhos de cada uma", async () => {
    const images = await import("@/lib/sanity/post-images");

    expect(images.urlForListImage(image)).toBe(`${file}?rect=0,188,2000,1125&w=1280&h=720&fit=crop`);
    expect(images.urlForHeroImage(image)).toBe(`${file}?rect=0,188,2000,1125&w=1920&h=1080&fit=crop`);
    expect(images.urlForOgImage(image)).toBe(`${file}?rect=0,225,2000,1050&w=1200&h=630&fit=crop`);
  });
});
