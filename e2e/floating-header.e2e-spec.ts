import { expect, test, type Page } from "@playwright/test";

const header = (page: Page) => page.locator("header[data-site-header]");

async function scrollByPixels(page: Page, pixels: number) {
  await page.evaluate((top) => window.scrollBy({ top, behavior: "instant" }), pixels);
}

async function openHome(page: Page) {
  await page.goto("/");
  // O cabeçalho só flutua depois que o JavaScript assume.
  await expect(header(page)).toHaveCSS("position", "sticky");
}

test("some ao descer, volta ao subir e perde o fundo no topo", async ({ page }) => {
  await openHome(page);

  await scrollByPixels(page, 600);
  await expect(header(page)).not.toBeInViewport();
  // A linha é uma sombra 1 px abaixo da caixa: escondido, ela apareceria no alto da tela.
  await expect(header(page)).toHaveCSS("box-shadow", "none");

  await scrollByPixels(page, -10);
  await expect(header(page)).toBeInViewport({ ratio: 1 });
  await expect(header(page)).not.toHaveCSS("box-shadow", "none");

  await scrollByPixels(page, -600);
  await expect(header(page)).toHaveCSS("box-shadow", "none");
  await expect(header(page)).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});

test("com o foco do teclado dentro, descer não o esconde", async ({ page }) => {
  await openHome(page);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");

  await scrollByPixels(page, 600);
  await expect(header(page)).toHaveAttribute("data-site-header", "floating");
});

test("receber o foco do teclado traz o cabeçalho escondido de volta", async ({ page }) => {
  await openHome(page);
  // O primeiro Tab para no atalho de conteúdo, que fica fora do cabeçalho.
  await page.keyboard.press("Tab");
  await scrollByPixels(page, 600);
  await expect(header(page)).not.toBeInViewport();

  await page.keyboard.press("Tab");

  await expect(header(page).locator('a[href="/"]')).toBeFocused();
  await expect(header(page)).toBeInViewport({ ratio: 1 });
  await expect(header(page)).toHaveAttribute("data-site-header", "floating");
  // Volta sem rolar a página: a pessoa não perde o lugar.
  expect(await page.evaluate(() => window.scrollY)).toBe(600);
});

test("com o menu do celular aberto, descer não o esconde", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await openHome(page);
  await header(page).locator("button[aria-expanded]").click();

  await scrollByPixels(page, 600);
  await expect(header(page)).toHaveAttribute("data-site-header", "floating");
});

test('"Voltar ao topo" volta à posição 0', async ({ page }) => {
  await openHome(page);
  await page.getByRole("link", { name: "Voltar ao topo" }).click();

  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("o título de uma âncora para abaixo do cabeçalho flutuante", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/servicos");
  await expect(header(page)).toHaveCSS("position", "sticky");
  // A âncora é aberta de baixo para cima: só assim o cabeçalho volta a flutuar.
  const link = page.getByRole("contentinfo").getByRole("link", { name: "Integrações" });
  await link.scrollIntoViewIfNeeded();
  await link.click();

  await expect(page).toHaveURL(/\/servicos#/);
  await expect(header(page)).toHaveAttribute("data-site-header", "floating");
  await expect(header(page)).toBeInViewport({ ratio: 1 });
  const title = page.getByRole("heading", { level: 2, name: "Integrações" });
  await expect(title).toBeInViewport();
  const headerBox = (await header(page).boundingBox())!;
  const headerBottom = headerBox.y + headerBox.height;

  // 1 px de folga para o arredondamento da rolagem.
  expect((await title.boundingBox())!.y).toBeGreaterThanOrEqual(headerBottom - 1);
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("o cabeçalho fica no início da página e sai com a rolagem", async ({ page }) => {
    await page.goto("/");

    await expect(header(page)).toHaveCSS("position", "relative");
    expect((await header(page).boundingBox())!.y).toBe(0);

    await scrollByPixels(page, 600);
    await expect(header(page)).not.toBeInViewport();
  });

  test("o link da marca leva ao início", async ({ page }) => {
    await page.goto("/servicos");
    await header(page).locator('a[href="/"]').click();

    await expect(page).toHaveURL("/");
  });

  test("na tela larga, os links do menu aparecem e levam à rota", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const links = header(page).getByRole("navigation").getByRole("listitem").getByRole("link");

    await expect(links.first()).toBeVisible();
    for (const link of await links.all()) await expect(link).toBeVisible();

    await links.filter({ hasText: "Serviços" }).click();
    await expect(page).toHaveURL("/servicos");
  });
});
