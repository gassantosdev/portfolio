import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const menu = (page: Page) => page.getByRole("navigation", { name: "Principal" });
const contactButton = (page: Page) => menu(page).getByRole("link", { name: "Contato", exact: true });
const openButton = (page: Page) => page.getByRole("button", { name: "Abrir menu" });
const closeButton = (page: Page) => page.getByRole("button", { name: "Fechar menu" });

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function openMenu(page: Page) {
  // Antes de a página ficar interativa o clique se perde; por isso a nova tentativa.
  await expect(async () => {
    if (await openButton(page).isVisible()) await openButton(page).click();
    await expect(closeButton(page)).toHaveAttribute("aria-expanded", "true", { timeout: 1_000 });
  }).toPass();
}

test.describe("botão de contato na tela larga", () => {
  test.use({ viewport: { width: 1024, height: 800 }, isMobile: false, hasTouch: false });

  test("vem depois dos links e antes do tema, só com contorno", async ({ page }) => {
    await page.goto("/");
    const button = contactButton(page);
    const blog = (await menu(page).getByRole("link", { name: "Blog" }).boundingBox())!;
    const theme = (await menu(page).getByRole("button", { name: /tema/i }).boundingBox())!;
    const box = (await button.boundingBox())!;

    expect(box.x).toBeGreaterThan(blog.x + blog.width);
    expect(theme.x).toBeGreaterThanOrEqual(box.x + box.width);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await expect(button).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(button).toHaveCSS("border-top-style", "solid");
    await expect(button).toHaveCSS("border-top-width", "2px");
    // O contorno tem a cor do texto: a laranja fica com as chamadas principais.
    const [border, text] = await button.evaluate((element) => {
      const style = getComputedStyle(element);
      return [style.borderTopColor, style.color];
    });
    expect(border).toBe(text);
  });

  test("sobe ao passar o mouse, como os outros botões", async ({ page }) => {
    await page.goto("/");

    await contactButton(page).hover();

    await expect(contactButton(page)).toHaveCSS("translate", "0px -2px");
  });

  test("os itens cabem em uma linha, também com Portfólio", async ({ page }) => {
    await page.goto("/");
    // Sem projetos publicados, o item é uma cópia de outro, inserida na página já carregada.
    await menu(page).locator("ul > li").first().evaluate((item) => {
      const copy = item.cloneNode(true) as HTMLElement;
      copy.querySelector("span")!.textContent = "Portfólio";
      item.after(copy);
    });

    const targets = page.getByRole("banner").locator("a:visible, button:visible");
    const centers = await targets.evaluateAll((items) =>
      items.map((item) => {
        const box = item.getBoundingClientRect();
        return Math.round(box.top + box.height / 2);
      }),
    );
    const heights = await menu(page)
      .getByRole("link")
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height));

    // Marca, quatro links, contato e tema.
    expect(centers).toHaveLength(7);
    expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1);
    expect(Math.max(...heights)).toBe(44);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
});

for (const width of [320, 360]) {
  test.describe(`botão de contato no menu em ${width} px`, () => {
    test.use({ viewport: { width, height: 740 } });

    test("fica no fim, na largura do menu", async ({ page }) => {
      await page.goto("/");
      await openMenu(page);

      await expect(menu(page).getByRole("listitem").last()).toHaveText("Contato");
      // O painel termina a transição antes da medida.
      await expect(menu(page).locator("ul")).toHaveCSS("translate", "none");
      const box = (await contactButton(page).boundingBox())!;
      // O painel tem 24 px de cada lado.
      expect(box.x).toBeCloseTo(24, 0);
      expect(box.width).toBeCloseTo(width - 48, 0);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });

    test("tocar nele fecha o menu e mostra o formulário", async ({ page }) => {
      await page.goto("/");
      await openMenu(page);

      await contactButton(page).click();

      await expect(openButton(page)).toHaveAttribute("aria-expanded", "false");
      await expect(page).toHaveURL("/#contato");
      await expect(page.locator("#contato form")).toBeInViewport();
    });

    test("com o menu fechado, não recebe foco", async ({ page }) => {
      await page.goto("/");
      const link = page.locator('header a[href="#contato"]');
      await expect(link).toBeHidden();

      await link.evaluate((element: HTMLElement) => element.focus());

      await expect(link).not.toBeFocused();
    });

    for (const theme of ["light", "dark"] as const) {
      test(`com o menu aberto no tema ${theme}, não há violação séria`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
        await page.goto("/");
        await openMenu(page);

        const { violations } = await new AxeBuilder({ page }).include("header").analyze();

        expect(violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
      });
    }
  });
}
