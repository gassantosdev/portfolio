import { expect, test } from "@playwright/test";
import { findSeriousViolations } from "./support/a11y";

for (const theme of ["light", "dark"] as const) {
  test(`endereço inexistente responde 404 com os links, no tema ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 740 });

    const response = await page.goto("/endereco-que-nao-existe");

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Página não encontrada");
    const main = page.locator("main");
    await expect(main.getByRole("link", { name: "Ir para o início" })).toHaveAttribute("href", "/");
    await expect(main.getByRole("link", { name: "Ir para o blog" })).toHaveAttribute("href", "/blog");
    for (const link of await main.getByRole("link", { name: /^Ir para/ }).all()) {
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(await findSeriousViolations(page)).toEqual([]);
  });
}
