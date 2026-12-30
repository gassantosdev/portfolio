import type { Locator } from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };

/** Maior opacidade (0 a 255) das linhas no canvas, antes da máscara e da opacidade do CSS. */
export const maxAlpha = (mesh: Locator) =>
  mesh.evaluate((canvas: HTMLCanvasElement) => {
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    return data.reduce((max, value, index) => (index % 4 === 3 ? Math.max(max, value) : max), 0);
  });

/**
 * Maior diferença para o fundo (0 a 255), do jeito que aparece na tela, numa parte sem texto de
 * `section`. O fundo é a cor de `backgroundSelector`.
 */
export async function maxContrast(section: Locator, backgroundSelector: string, part: (box: Box) => Box) {
  const box = await section.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + window.scrollX, y: y + window.scrollY, width, height };
  });
  const { x, y, width, height } = part(box);
  // Para cima, para não pegar um pixel da seção vizinha.
  const clip = { x: Math.ceil(x), y: Math.ceil(y), width: Math.floor(width), height: Math.floor(height) };
  const image = await section.page().screenshot({ fullPage: true, clip });

  return section.page().evaluate(
    async ([base64, selector]) => {
      const { backgroundColor } = getComputedStyle(document.querySelector(selector)!);
      const background = backgroundColor.match(/\d+/g)!.map(Number);
      const picture = new Image();
      picture.src = `data:image/png;base64,${base64}`;
      await picture.decode();
      const canvas = document.createElement("canvas");
      canvas.width = picture.width;
      canvas.height = picture.height;
      const context = canvas.getContext("2d")!;
      context.drawImage(picture, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      return data.reduce(
        (max, value, index) => (index % 4 === 3 ? max : Math.max(max, Math.abs(value - background[index % 4]))),
        0,
      );
    },
    [image.toString("base64"), backgroundSelector],
  );
}
