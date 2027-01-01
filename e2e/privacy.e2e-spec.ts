import { expect, test } from "@playwright/test";
import { findSeriousViolations } from "./support/a11y";

test("o rodapé leva ao aviso, que está no sitemap", async ({ page, request }) => {
  await page.goto("/");

  await page.getByRole("contentinfo").getByRole("link", { name: "Privacidade" }).click();

  await expect(page).toHaveURL("/privacidade");
  await expect(page.getByRole("heading", { level: 1, name: "Privacidade" })).toBeVisible();
  expect(await (await request.get("/sitemap.xml")).text()).toContain(
    "<loc>https://gsantos.dev.br/privacidade</loc>",
  );
});

for (const theme of ["light", "dark"] as const) {
  test(`em 320 px, /privacidade no tema ${theme} cabe na tela e não tem violação séria`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/privacidade");

    await expect(page.getByRole("heading", { level: 1, name: "Privacidade" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(await findSeriousViolations(page)).toEqual([]);
  });
}
