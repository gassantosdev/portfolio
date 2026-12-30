import { expect, test, type Page } from "@playwright/test";

const itemNames = ["Serviços", "Competências", "Sobre", "Blog", "Contato"];
const phone = { width: 360, height: 740 };

const menu = (page: Page) => page.getByRole("navigation", { name: "Principal" });
const menuLink = (page: Page, name: string) => menu(page).getByRole("link", { name, exact: true });
const openButton = (page: Page) => page.getByRole("button", { name: "Abrir menu" });
const closeButton = (page: Page) => page.getByRole("button", { name: "Fechar menu" });

async function openMenu(page: Page) {
  // Antes de a página ficar interativa o clique se perde; por isso a nova tentativa.
  await expect(async () => {
    if (await openButton(page).isVisible()) await openButton(page).click();
    await expect(closeButton(page)).toHaveAttribute("aria-expanded", "true", { timeout: 1_000 });
  }).toPass();
}

async function expectClosed(page: Page) {
  await expect(openButton(page)).toHaveAttribute("aria-expanded", "false");
  for (const name of itemNames) await expect(menuLink(page, name)).toBeHidden();
}

test.describe("menu no celular", () => {
  test.use({ viewport: phone });

  test("os itens ficam ocultos até tocar no botão", async ({ page }) => {
    await page.goto("/");
    await expectClosed(page);

    await openMenu(page);

    for (const name of itemNames) await expect(menuLink(page, name)).toBeVisible();
  });

  test("fecha ao escolher um item", async ({ page }) => {
    await page.goto("/");
    await openMenu(page);

    await menuLink(page, "Contato").click();

    await expectClosed(page);
  });

  test("fecha com Esc e devolve o foco ao botão", async ({ page }) => {
    await page.goto("/");
    await openMenu(page);
    await menuLink(page, "Sobre").focus();

    await page.keyboard.press("Escape");

    await expectClosed(page);
    await expect(openButton(page)).toBeFocused();
  });

  test("fecha ao tocar fora", async ({ page }) => {
    await page.goto("/");
    await openMenu(page);

    await page.mouse.click(phone.width / 2, phone.height - 40);

    await expectClosed(page);
  });

  test("fecha ao passar para tela larga", async ({ page }) => {
    await page.goto("/");
    await openMenu(page);

    await page.setViewportSize({ width: 1024, height: 740 });
    await expect(closeButton(page)).toBeHidden();
    await page.setViewportSize(phone);

    await expectClosed(page);
  });

  test("fechado, os itens não recebem foco", async ({ page }) => {
    await page.goto("/");
    await openMenu(page);
    await closeButton(page).click();
    await expectClosed(page);

    await page.keyboard.press("Tab");

    await expect(menu(page).locator("a:focus")).toHaveCount(0);
  });
});

test.describe("menu na tela larga", () => {
  test("em 1023 px os itens seguem no menu sanduíche", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 800 });
    await page.goto("/");

    await expectClosed(page);
  });

  test("em 1024 px os itens aparecem e o botão some", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto("/");

    for (const name of itemNames) await expect(menuLink(page, name)).toBeVisible();
    await expect(openButton(page)).toBeHidden();
  });
});

for (const width of [320, 360, 1024]) {
  test.describe(`em ${width} px`, () => {
    test.use({ viewport: { width, height: 740 }, reducedMotion: "reduce" });

    for (const path of ["/", "/blog"]) {
      test(`${path} não tem rolagem lateral e os alvos têm 44 px`, async ({ page }) => {
        await page.goto(path);
        if (width < 1024) await openMenu(page);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);

        const targets = page.getByRole("banner").locator("a:visible, button:visible");
        for (const target of await targets.all()) {
          const box = await target.boundingBox();
          expect(box?.width).toBeGreaterThanOrEqual(44);
          expect(box?.height).toBeGreaterThanOrEqual(44);
        }
      });
    }
  });
}

test("a primeira tecla Tab mostra o link que leva ao conteúdo", async ({ page }) => {
  await page.goto("/");
  const skipLink = page.getByRole("link", { name: "Pular para o conteúdo" });
  await expect(skipLink).not.toBeInViewport();

  await page.keyboard.press("Tab");

  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

for (const [motion, behavior] of [
  ["reduce", "auto"],
  ["no-preference", "smooth"],
] as const) {
  test(`com movimento "${motion}", a âncora #contato rola pelo navegador`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto("/");
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", behavior);
    if ((page.viewportSize()?.width ?? 0) < 1024) await openMenu(page);

    await menuLink(page, "Contato").click();

    await expect(page).toHaveURL("/#contato");
    await expect(page.locator("#contato")).toBeInViewport();
  });
}

test("/blog/admin não mostra o cabeçalho do site", async ({ page }) => {
  await page.goto("/blog/admin");

  await expect(menu(page)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Pular para o conteúdo" })).toHaveCount(0);
});
