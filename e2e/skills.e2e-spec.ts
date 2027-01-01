import { expect, test } from "@playwright/test";

const sitePages = ["/", "/servicos", "/sobre", "/privacidade", "/blog", "/blog/artigo-ficticio", "/blog/admin"];

test("/competencias responde 404 com a página de não encontrada", async ({ page }) => {
  const response = await page.goto("/competencias");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Página não encontrada");
});

test("o sitemap não lista /competencias", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();

  expect(sitemap).toContain("/servicos</loc>");
  expect(sitemap).not.toContain("/competencias");
});

test("nenhum link do site aponta para /competencias", async ({ page }) => {
  for (const path of sitePages) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const paths = await page
      .locator("a[href]")
      .evaluateAll((links) => links.map((link) => new URL((link as HTMLAnchorElement).href).pathname));
    expect(paths, path).not.toContain("/competencias");
  }
});
