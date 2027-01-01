import { expect, test, type Page } from "@playwright/test";
import { maxAlpha, maxContrast } from "./support/mesh";

const mesh = (page: Page) => page.locator("#inicio canvas.mesh-fade");
const title = (page: Page) => page.getByRole("heading", { level: 1, name: "Gleydson Santos" });
const snapshot = (page: Page) => mesh(page).evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

test("a malha cobre 65% da largura, a partir da direita, e some para a esquerda", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  const viewport = await page.evaluate(() => document.documentElement.clientWidth);

  const box = await mesh(page).boundingBox();
  expect(box?.x).toBeCloseTo(viewport * 0.35, 0);
  expect(box?.width).toBeCloseTo(viewport * 0.65, 0);

  await expect.poll(() => maxAlpha(mesh(page))).toBeGreaterThan(0);
  // O alto da hero, onde não há texto.
  const hero = page.locator("#inicio");
  const contrast = (from: number, to: number) =>
    maxContrast(hero, "body", ({ x, y, width }) => ({ x: x + width * from, y: y + 4, width: width * (to - from), height: 60 }));
  const [left, limit, middle, edge] = [
    await contrast(0, 0.34),
    // Perto do limite ela já precisa ser vista, e não só existir.
    await contrast(0.4, 0.45),
    await contrast(0.65, 0.7),
    await contrast(0.94, 1),
  ];
  expect(left).toBe(0);
  expect(limit).toBeGreaterThanOrEqual(1);
  expect(middle).toBeGreaterThan(limit);
  expect(edge).toBeGreaterThan(middle);
  expect(edge).toBeLessThanOrEqual(255 * (viewport < 1024 ? 0.075 : 0.15) + 1);
});

test("em tela grande, a malha se move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1024, height: 740 });
  await page.goto("/");
  await expect.poll(() => maxAlpha(mesh(page))).toBeGreaterThan(0);

  const first = await snapshot(page);

  await expect.poll(() => snapshot(page)).not.toBe(first);
});

for (const { name, width, reducedMotion } of [
  { name: "com movimento reduzido", width: 1280, reducedMotion: "reduce" },
  { name: "em tela pequena", width: 1023, reducedMotion: "no-preference" },
  { name: "no celular", width: 360, reducedMotion: "no-preference" },
] as const) {
  test(`${name}, a malha aparece parada`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    await expect.poll(() => maxAlpha(mesh(page))).toBeGreaterThan(0);

    const first = await snapshot(page);
    await page.waitForTimeout(300);

    expect(await snapshot(page)).toBe(first);
  });
}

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

// Em 600 e 667 px (celular deitado) a sobra do canvas do 3D é maior que a margem da tela.
for (const width of [320, 360, 600, 667]) {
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
