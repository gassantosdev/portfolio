import { expect, test } from "@playwright/test";
import { rejectFormPage } from "../lib/moderation/html";
import { findSeriousViolations } from "./support/a11y";

const themes = {
  light: "rgb(255, 255, 255)",
  dark: "rgb(10, 16, 48)",
};

for (const theme of ["light", "dark"] as const) {
  test(`link inválido responde 400 no tema ${theme} do sistema`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });

    const response = await page.goto("/api/moderate/approve?token=token.invalido");

    expect(response?.status()).toBe(400);
    await expect(page.locator("body")).toHaveCSS("background-color", themes[theme]);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    expect(await findSeriousViolations(page)).toEqual([]);
  });

  test(`o formulário de rejeição no tema ${theme} cabe em 320 px`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.setViewportSize({ width: 320, height: 740 });
    await page.setContent(rejectFormPage("token-ficticio"));

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const button = page.getByRole("button", { name: "Confirmar rejeição" });
    expect((await button.boundingBox())?.height).toBeGreaterThanOrEqual(48);
    expect(await findSeriousViolations(page)).toEqual([]);
  });
}
