import { expect, test, type Locator, type Page } from "@playwright/test";

const heroButton = (page: Page) => page.getByRole("main").locator("a.button-feedback").first();
const menuLink = (page: Page) =>
  page.locator("header[data-site-header]").getByRole("navigation").getByRole("link", { name: "Serviços" });

/** Contraste da WCAG entre o texto e o fundo do botão, já com o `brightness` aplicado. */
function contrastOf(button: Locator) {
  return button.evaluate((element) => {
    const style = getComputedStyle(element);
    const factor = Number(/brightness\(([\d.]+)\)/.exec(style.filter)?.[1] ?? 1);
    const canvas = document.createElement("canvas").getContext("2d")!;
    const luminance = (color: string) => {
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      const [red, green, blue] = [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => {
        const channel = Math.min(255, value * factor) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const [high, low] = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => b - a);
    return (high + 0.05) / (low + 0.05);
  });
}

test.describe("com o mouse", () => {
  test.skip(({ isMobile }) => isMobile, "efeito de mouse não vale para toque");

  for (const theme of ["light", "dark"] as const) {
    test(`no tema ${theme}, o botão da hero sobe, clareia e mantém o contraste AA`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/");
      const button = heroButton(page);
      await expect(button).toHaveCSS("filter", "none");

      await button.hover();

      await expect(button).toHaveCSS("translate", "0px -2px");
      await expect(button).toHaveCSS("filter", "brightness(1.1)");
      await expect(button).toHaveCSS("transition-duration", /0\.15s/);
      expect(await contrastOf(button)).toBeGreaterThanOrEqual(4.5);
    });
  }

  test("ao clicar, o botão afunda", async ({ page }) => {
    await page.goto("/");
    const button = heroButton(page);
    await button.hover();
    await page.mouse.down();

    await expect(button).toHaveCSS("scale", "0.97");
    await expect(button).toHaveCSS("translate", "0px");
  });

  test("botão desabilitado não muda", async ({ page }) => {
    await page.goto("/");
    const button = page.locator('#contato button[type="submit"]');
    await button.evaluate((element) => element.setAttribute("disabled", ""));

    await button.hover({ force: true });
    await page.mouse.down();

    await expect(button).toHaveCSS("translate", "none");
    await expect(button).toHaveCSS("scale", "none");
    await expect(button).toHaveCSS("filter", "none");
  });

  test("com movimento reduzido, o botão não se desloca", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const button = heroButton(page);

    await button.hover();
    await expect(button).toHaveCSS("filter", "brightness(1.1)");
    await expect(button).toHaveCSS("translate", "none");

    await page.mouse.down();
    await expect(button).toHaveCSS("scale", "none");
  });

  test("o sublinhado do menu surge com o mouse", async ({ page }) => {
    await page.goto("/");
    const line = menuLink(page).locator("span");
    await expect(line).toHaveCSS("background-size", "0% 1px");

    await menuLink(page).hover();

    await expect(line).toHaveCSS("background-size", "100% 1px");
  });

  test("o sublinhado do menu surge com o foco do teclado", async ({ page }) => {
    await page.goto("/");
    const line = menuLink(page).locator("span");
    // O foco anda pelo teclado até o link, para valer o `:focus-visible`.
    for (let step = 0; step < 12; step += 1) {
      await page.keyboard.press("Tab");
      if (await menuLink(page).evaluate((link) => link === document.activeElement)) break;
    }

    await expect(menuLink(page)).toBeFocused();
    await expect(line).toHaveCSS("background-size", "100% 1px");
  });

  test("o sublinhado de um link é redesenhado com o mouse", async ({ page }) => {
    await page.goto("/");
    const link = page.getByRole("contentinfo").getByRole("link", { name: "Voltar ao topo" });
    const line = link.locator(".link-redraw");
    await expect(line).toHaveCSS("background-size", "100% 1px");
    await expect(line).toHaveCSS("animation-name", "none");

    await link.hover();

    await expect(line).toHaveCSS("animation-name", "link-line");
  });

  test("o sublinhado do e-mail na privacidade é redesenhado com o mouse", async ({ page }) => {
    await page.goto("/privacidade");
    const link = page.getByRole("main").locator('a[href^="mailto:"]').first();
    const line = link.locator(".link-redraw");
    await expect(line).toHaveCSS("animation-name", "none");

    await link.hover();

    await expect(line).toHaveCSS("animation-name", "link-line");
  });

  test("o link no texto do artigo muda a cor e mantém o sublinhado", async ({ page }) => {
    await page.goto("/blog/artigo-ficticio");
    const link = page.getByRole("link", { name: "um link" });
    const color = () => link.evaluate((element) => getComputedStyle(element).color);
    const initial = await color();
    await expect(link).toHaveCSS("text-decoration-line", "underline");

    await link.hover();

    await expect.poll(color).not.toBe(initial);
    await expect(link).toHaveCSS("text-decoration-line", "underline");
  });
});

const referencesButton = (page: Page) =>
  page.getByRole("button", { name: /Referências, fontes e estudos/ });

test("o botão das referências sobe e muda de cor com o mouse, e afunda ao clicar", async ({ page, isMobile }) => {
  test.skip(isMobile, "efeito de mouse não vale para toque");
  await page.goto("/blog/artigo-ficticio");
  const button = referencesButton(page);
  const color = () => button.evaluate((element) => getComputedStyle(element).color);
  const initial = await color();

  await button.hover();

  await expect(button).toHaveCSS("translate", "0px -2px");
  await expect(button).toHaveCSS("filter", "brightness(1.1)");
  await expect.poll(color).not.toBe(initial);

  await page.mouse.down();

  await expect(button).toHaveCSS("scale", "0.97");
});

/** Distância, em px, entre a linha de base do texto e o topo de cada sublinhado em repouso. */
function underlineOffsets(page: Page) {
  return page.locator(".link-redraw").evaluateAll((lines) =>
    lines.map((line) => {
      // A base de um bloco vazio em linha fica sobre a linha de base do texto.
      const probe = document.createElement("span");
      probe.style.display = "inline-block";
      // Sem quebra, a sonda não fica numa linha e o texto na de baixo.
      (line as HTMLElement).style.whiteSpace = "nowrap";
      line.prepend(probe);
      const baseline = probe.getBoundingClientRect().bottom;
      const box = line.getClientRects()[0];
      probe.remove();
      const position = getComputedStyle(line).backgroundPositionY;
      const top = position.endsWith("%")
        ? ((box.height - 1) * parseFloat(position)) / 100
        : parseFloat(position);
      // A linha precisa caber na caixa do texto para ser pintada.
      return top + 1 <= box.height ? box.top + top - baseline : Number.NaN;
    }),
  );
}

for (const path of ["/", "/blog/artigo-ficticio", "/pagina-que-nao-existe", "/privacidade"]) {
  test(`em ${path}, o sublinhado em repouso fica a 5 px da linha de base`, async ({ page }) => {
    await page.goto(path);
    if (path.startsWith("/blog/")) {
      // O clique se repete até a página responder.
      await expect(async () => {
        const button = referencesButton(page);
        if ((await button.getAttribute("aria-expanded")) !== "true") await button.click();
        await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
      }).toPass();
    }
    await page.evaluate(() => document.fonts.ready);

    const offsets = await underlineOffsets(page);

    expect(offsets.length).toBeGreaterThan(0);
    for (const offset of offsets) expect(Math.abs(offset - 5)).toBeLessThanOrEqual(1);
  });
}

test("no toque, o botão não sobe nem clareia", async ({ page, isMobile }) => {
  test.skip(!isMobile, "só no celular");
  await page.goto("/");
  const button = heroButton(page);

  await button.hover();

  await expect(button).toHaveCSS("translate", "none");
  await expect(button).toHaveCSS("filter", "none");
});
