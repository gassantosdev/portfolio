import { expect, test } from "@playwright/test";
import { findSeriousViolations } from "./support/a11y";

// Violações que já existem hoje, uma por linha. Não acrescente: corrija a página.
const knownViolations: string[] = [];

test.beforeEach(async ({ page }) => {
  await page.goto("/blog/admin");
  await expect(page.getByRole("button", { name: "Entrar com GitHub" })).toBeVisible();
});

test("o login do admin não tem violação séria nova", async ({ page }) => {
  const violations = await findSeriousViolations(page);

  expect(violations.filter((violation) => !knownViolations.includes(violation))).toEqual([]);
});

for (const width of [320, 360, 1280]) {
  test(`em ${width} px, o login cabe na tela e os alvos têm 44 px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const targets = page.locator("header, main").locator("a, button");
    await expect(targets).toHaveCount(3);
    for (const target of await targets.all()) {
      expect((await target.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    }
  });
}

test("o apoio de acessibilidade aponta uma violação séria introduzida", async ({ page }) => {
  await page.evaluate(() => {
    const image = document.createElement("img");
    image.src = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
    document.body.append(image);
  });

  const violations = await findSeriousViolations(page);

  expect(violations).toContain("image-alt: img");
});
