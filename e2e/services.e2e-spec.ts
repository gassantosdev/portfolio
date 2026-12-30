import { expect, test } from "@playwright/test";
import { findSeriousViolations } from "./support/a11y";

const site = "https://gsantos.dev.br";

test("/servicos publica título, descrição, canônico e entra no sitemap", async ({ page, request }) => {
  await page.goto("/servicos");

  await expect(page).toHaveTitle("Sistemas sob medida, integrações e IA | Gleydson Santos");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Sistemas sob medida, integrações com ERPs e pagamentos, painéis de gestão e IA aplicada: para quem serve, o que inclui e o que muda.",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${site}/servicos`);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`<loc>${site}/servicos</loc>`);
});

const serviceNames = ["Sistemas sob medida", "Integrações", "Painéis de gestão", "IA aplicada"];

test("cada serviço do rodapé leva ao seu bloco", async ({ page }) => {
  await page.goto("/");

  for (const name of serviceNames) {
    await page.getByRole("contentinfo").getByRole("link", { name }).click();

    await expect(page).toHaveURL(/\/servicos#/);
    await expect(page.getByRole("heading", { level: 2, name })).toBeInViewport();
  }
});

test("cada serviço do início leva ao seu bloco", async ({ page }) => {
  for (const name of serviceNames) {
    await page.goto("/");
    await page.getByRole("main").getByRole("link", { name, exact: true }).click();

    await expect(page).toHaveURL(/\/servicos#/);
    await expect(page.getByRole("heading", { level: 2, name })).toBeInViewport();
  }
});

for (const width of [320, 360]) {
  test(`em ${width} px, /servicos não tem rolagem lateral`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/servicos");

    await expect(page.getByRole("heading", { level: 1, name: "Serviços" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`em ${width} px, /servicos no tema ${theme} não tem violação séria`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/servicos");

      await expect(page.getByRole("heading", { level: 1, name: "Serviços" })).toBeVisible();
      expect(await findSeriousViolations(page)).toEqual([]);
    });
  }
}
