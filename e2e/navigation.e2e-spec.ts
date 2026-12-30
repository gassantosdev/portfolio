import { expect, test, type Page } from "@playwright/test";

async function openMenu(page: Page) {
  const toggle = page.getByRole("button", { name: "Abrir menu" });
  const opened = page.getByRole("button", { name: "Fechar menu" });

  // Antes de a página ficar interativa o toque se perde; por isso a nova tentativa.
  await expect(async () => {
    if (await toggle.isVisible()) await toggle.tap();
    await expect(opened).toHaveAttribute("aria-expanded", "true", { timeout: 1_000 });
  }).toPass();
}

test("do início se chega ao blog pelo menu", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await openMenu(page);

  await page.getByRole("banner").getByRole("link", { name: "Blog", exact: true }).click();

  await expect(page).toHaveURL("/blog");
  await expect(page.getByRole("heading", { name: "Blog", exact: true })).toBeVisible();
});
