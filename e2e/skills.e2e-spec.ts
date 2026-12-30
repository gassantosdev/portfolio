import { expect, test } from "@playwright/test";
import { findSeriousViolations } from "./support/a11y";

const site = "https://gsantos.dev.br";

test("/competencias publica título, descrição, canônico e entra no sitemap", async ({ page, request }) => {
  await page.goto("/competencias");

  await expect(page).toHaveTitle("Backend, arquitetura e IA | Gleydson Santos");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Produto, arquitetura, backend e IA no desenvolvimento, com Node.js, NestJS, TypeScript, PostgreSQL, AWS, React e Next.js.",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${site}/competencias`);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(
    `<loc>${site}/competencias</loc>`,
  );
});

for (const width of [320, 360]) {
  test(`em ${width} px, /competencias não tem rolagem lateral`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/competencias");

    await expect(page.getByRole("heading", { level: 1, name: "Competências" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`em ${width} px, /competencias no tema ${theme} não tem violação séria`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/competencias");

      await expect(page.getByRole("heading", { level: 1, name: "Competências" })).toBeVisible();
      expect(await findSeriousViolations(page)).toEqual([]);
    });
  }
}
