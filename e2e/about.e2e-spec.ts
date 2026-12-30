import { expect, test } from "@playwright/test";
import { findSeriousViolations } from "./support/a11y";

const site = "https://gsantos.dev.br";
const description =
  "Desenvolvedor de software com mais de 5 anos de experiência, do frontend em React a APIs, dados e arquitetura, com atuação também como líder técnico.";

test("/sobre publica título, descrição, canônico e entra no sitemap", async ({ page, request }) => {
  await page.goto("/sobre");

  await expect(page).toHaveTitle("Sobre Gleydson Santos, desenvolvedor de software");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", description);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${site}/sobre`);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`<loc>${site}/sobre</loc>`);
});

test("/sobre não tem imagem quebrada", async ({ page }) => {
  await page.goto("/sobre");

  await expect(page.getByRole("heading", { level: 1, name: "Sobre" })).toBeVisible();
  const broken = await page
    .getByRole("main")
    .locator("img")
    .evaluateAll((images) =>
      (images as HTMLImageElement[]).filter((img) => img.complete && img.naturalWidth === 0).length,
    );
  expect(broken).toBe(0);
});

for (const width of [320, 360]) {
  test(`em ${width} px, /sobre não tem rolagem lateral`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/sobre");

    await expect(page.getByRole("heading", { level: 1, name: "Sobre" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`em ${width} px, /sobre no tema ${theme} não tem violação séria`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/sobre");

      await expect(page.getByRole("heading", { level: 1, name: "Sobre" })).toBeVisible();
      expect(await findSeriousViolations(page)).toEqual([]);
    });
  }
}
