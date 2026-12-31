import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 360, height: 740 } });

const toggle = (page: Page) => page.locator("header button[aria-controls]");
const panel = (page: Page) => page.locator("header nav ul");
const iconLines = (page: Page) => toggle(page).locator("path");

async function openMenu(page: Page) {
  // Antes de a página ficar interativa o clique se perde; por isso a nova tentativa.
  await expect(async () => {
    if ((await toggle(page).getAttribute("aria-expanded")) !== "true") await toggle(page).click();
    await expect(toggle(page)).toHaveAttribute("aria-expanded", "true", { timeout: 1_000 });
  }).toPass();
}

test("o painel desliza com fade em 0,2 s ao abrir e ao fechar", async ({ page }) => {
  await page.goto("/");
  await expect(panel(page)).toHaveCSS("visibility", "hidden");
  await expect(panel(page)).toHaveCSS("opacity", "0");
  await expect(panel(page)).toHaveCSS("translate", "0px -8px");

  await openMenu(page);

  await expect(panel(page)).toHaveCSS("transition-duration", /0\.2s/);
  await expect(panel(page)).toHaveCSS("opacity", "1");
  await expect(panel(page)).toHaveCSS("translate", "none");

  await toggle(page).click();

  // A visibilidade entra na transição para o painel não sumir antes do fade.
  await expect(panel(page)).toHaveCSS("transition-property", /visibility/);
  await expect(panel(page)).toHaveCSS("visibility", "hidden");
});

test("o ícone do menu vira um X e volta", async ({ page }) => {
  await page.goto("/");
  await expect(iconLines(page)).toHaveCount(3);
  await expect(iconLines(page).first()).toHaveCSS("rotate", "none");

  await openMenu(page);

  await expect(iconLines(page).nth(0)).toHaveCSS("rotate", "45deg");
  await expect(iconLines(page).nth(1)).toHaveCSS("opacity", "0");
  await expect(iconLines(page).nth(2)).toHaveCSS("rotate", "-45deg");
  await expect(iconLines(page).nth(0)).toHaveCSS("transition-duration", /0\.2s/);

  await page.keyboard.press("Escape");

  await expect(iconLines(page).first()).toHaveCSS("rotate", "none");
  await expect(iconLines(page).nth(1)).toHaveCSS("opacity", "1");
});

test("com movimento reduzido, o menu abre na hora", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await openMenu(page);

  await expect(panel(page)).toHaveCSS("transition-property", "none");
  await expect(iconLines(page).first()).toHaveCSS("transition-property", "none");
});

test("na tela larga, o menu não tem animação", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  await expect(panel(page)).toHaveCSS("visibility", "visible");
  await expect(panel(page)).toHaveCSS("opacity", "1");
  await expect(panel(page)).toHaveCSS("translate", "none");
  await expect(panel(page)).toHaveCSS("transition-property", "none");
});

const question = (page: Page) =>
  page.getByRole("region", { name: "Perguntas frequentes" }).locator("details").nth(1);

const answerStyle = (page: Page) =>
  question(page).evaluate((details) => {
    const style = getComputedStyle(details, "::details-content");
    return { property: style.transitionProperty, duration: style.transitionDuration };
  });

test("a altura da resposta abre de forma suave", async ({ page }) => {
  await page.goto("/servicos");

  const { property, duration } = await answerStyle(page);

  expect(property).toContain("block-size");
  expect(duration).toContain("0.2s");
  await question(page).locator("summary").click();
  await expect(question(page).locator("p")).toBeInViewport({ ratio: 1 });
});

// Simula o navegador sem o recurso: o CSS chega com a condição do `@supports` falsa.
async function withoutInterpolateSize(page: Page) {
  const disabled = { count: 0 };
  await page.route("**/*.css*", async (route) => {
    const response = await route.fetch();
    const css = (await response.text()).replace(/@supports\s*\(interpolate-size:\s*allow-keywords\)/g, () => {
      disabled.count += 1;
      return "@supports (interpolate-size: sem-suporte)";
    });
    await route.fulfill({ response, body: css });
  });
  return disabled;
}

test("sem o recurso de altura suave, a resposta abre inteira", async ({ page }) => {
  const disabled = await withoutInterpolateSize(page);
  await page.goto("/servicos");
  expect(disabled.count).toBeGreaterThan(0);

  expect((await answerStyle(page)).property).not.toContain("block-size");
  await question(page).locator("summary").click();

  await expect(question(page).locator("p")).toBeInViewport({ ratio: 1 });
});

test("com movimento reduzido, a resposta abre na hora", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/servicos");

  expect((await answerStyle(page)).property).not.toContain("block-size");
});
