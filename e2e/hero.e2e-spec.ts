import { expect, test, type Page } from "@playwright/test";

const mesh = (page: Page) => page.locator("#inicio canvas");
const title = (page: Page) => page.getByRole("heading", { level: 1, name: "Gleydson Santos" });
const snapshot = (page: Page) => mesh(page).evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

/** Maior opacidade (0 a 255) numa faixa vertical do canvas, dada em frações da largura. */
function maxAlpha(page: Page, from: number, to: number) {
  return mesh(page).evaluate(
    (canvas: HTMLCanvasElement, [start, end]) => {
      const x = Math.floor(canvas.width * start);
      const width = Math.max(1, Math.floor(canvas.width * (end - start)));
      const { data } = canvas.getContext("2d")!.getImageData(x, 0, width, canvas.height / 3);
      return data.reduce((max, value, index) => (index % 4 === 3 ? Math.max(max, value) : max), 0);
    },
    [from, to],
  );
}

test("a malha cobre a metade direita e some em direção ao meio", async ({ page }) => {
  await page.goto("/");
  const viewport = await page.evaluate(() => document.documentElement.clientWidth);

  const box = await mesh(page).boundingBox();
  expect(box?.x).toBeCloseTo(viewport / 2, 0);
  expect(box?.width).toBeCloseTo(viewport / 2, 0);

  await expect.poll(() => maxAlpha(page, 0.9, 1)).toBeGreaterThan(0);
  const limit = 255 * (viewport < 1024 ? 0.175 : 0.35);
  expect(await maxAlpha(page, 0.9, 1)).toBeLessThanOrEqual(Math.ceil(limit) + 1);
  expect(await maxAlpha(page, 0, 0.05)).toBeLessThanOrEqual(1);
});

test("a malha se move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect.poll(() => maxAlpha(page, 0.9, 1)).toBeGreaterThan(0);

  const first = await snapshot(page);

  await expect.poll(() => snapshot(page)).not.toBe(first);
});

test("com movimento reduzido, a malha aparece parada", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect.poll(() => maxAlpha(page, 0.9, 1)).toBeGreaterThan(0);

  const first = await snapshot(page);
  await page.waitForTimeout(300);

  expect(await snapshot(page)).toBe(first);
});

test("os links da hero são clicáveis sobre a malha", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Falar sobre um projeto" }).click();
  await expect(page).toHaveURL("/#contato");

  await page.goto("/");
  await page.getByRole("link", { name: "Conhecer os serviços" }).click();
  await expect(page).toHaveURL("/servicos");
});

test("sem suporte a canvas, a hero aparece sem a malha e sem erro", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });

  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  // O botão de tema só responde depois da hidratação, quando a malha já tentou desenhar.
  await expect(async () => {
    const toDark = page.getByRole("button", { name: "Mudar para o tema escuro" });
    if (await toDark.isVisible()) await toDark.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark", { timeout: 1_000 });
  }).toPass();

  await expect(title(page)).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a hero aparece", async ({ page }) => {
    await page.goto("/");

    await expect(title(page)).toBeVisible();
    await expect(page.getByRole("link", { name: "Falar sobre um projeto" })).toBeVisible();
  });
});

for (const width of [320, 360]) {
  test(`em ${width} px não há rolagem lateral`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    await expect(title(page)).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
