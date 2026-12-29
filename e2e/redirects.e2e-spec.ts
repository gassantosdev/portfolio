import { expect, test, type Page } from "@playwright/test";

async function expectAdminLogin(page: Page) {
  await expect(page).toHaveURL("/blog/admin");
  await expect(page.getByRole("button", { name: "Entrar com GitHub" })).toBeVisible();
}

for (const path of ["/admin/comentarios", "/blog/studio", "/blog/admin/studio"]) {
  test(`${path} chega ao login do admin`, async ({ page }) => {
    await page.goto(path);

    await expectAdminLogin(page);
  });
}

test("/blog/admin/comentarios sem sessão volta ao login sem mostrar comentário", async ({
  page,
  request,
}) => {
  const response = await request.get("/blog/admin/comentarios", { maxRedirects: 0 });

  expect(response.status()).toBe(307);
  expect(response.headers().location).toMatch(/\/blog\/admin$/);

  await page.goto("/blog/admin/comentarios");

  await expectAdminLogin(page);
  await expect(page.getByRole("heading", { name: "Curadoria de comentários" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /aprovar|rejeitar/i })).toHaveCount(0);
});
