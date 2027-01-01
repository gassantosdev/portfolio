import { expect, test, type Page } from "@playwright/test";

const orange = "rgb(255, 138, 31)";
const control = "rgb(239, 242, 250)";
const last = 5;

const phases = (page: Page) => page.getByRole("region", { name: "Do problema de negócio à produção" }).locator("ol > li");
const dot = (page: Page, position: number) => phases(page).nth(position).locator("[data-phase-dot]");
const line = (page: Page, position: number) => phases(page).nth(position).locator("[data-phase-line]");

/** Leva o centro do círculo para 40 px acima do meio da tela. */
const scrollToPhase = (page: Page, position: number) =>
  dot(page, position).evaluate((element) => {
    const { top, height } = element.getBoundingClientRect();
    window.scrollBy({ top: top + height / 2 - (window.innerHeight / 2 - 40), behavior: "instant" });
  });

async function expectOnlyOrange(page: Page, current: number) {
  for (let position = 0; position <= last; position++) {
    const circle = dot(page, position);
    if (position === current) await expect(circle).toHaveCSS("border-top-color", orange);
    else await expect(circle).not.toHaveCSS("border-top-color", orange);
  }
}

test("o destaque acompanha a fase que passou do meio da tela, na descida e na subida", async ({ page }) => {
  await page.goto("/");
  await expectOnlyOrange(page, 0);

  for (const position of [0, 1, 2, 3, 4, 5, 3, 1, 0]) {
    await scrollToPhase(page, position);

    await expectOnlyOrange(page, position);
    await expect(dot(page, position)).toHaveCSS("scale", "1.15");
    await expect(dot(page, position)).toHaveCSS("transition-duration", "0.3s");
  }
});

test("depois da seção, o destaque fica em Produção", async ({ page }) => {
  await page.goto("/");
  await expectOnlyOrange(page, 0);

  await page.locator("#contato").evaluate((element) => element.scrollIntoView({ behavior: "instant" }));

  await expectOnlyOrange(page, last);
});

test("a linha tem cor até a fase atual, e não depois", async ({ page }) => {
  await page.goto("/");

  for (const current of [2, last, 1]) {
    await scrollToPhase(page, current);
    await expectOnlyOrange(page, current);

    for (let position = 0; position <= last; position++) {
      // O trecho de cada item sai do círculo dele; o de Produção é o fim da linha.
      const filled = position < current || current === last;
      if (filled) await expect(line(page, position)).toHaveCSS("background-image", /linear-gradient/);
      else {
        await expect(line(page, position)).toHaveCSS("background-image", "none");
        await expect(line(page, position)).toHaveCSS("background-color", control);
      }
    }
  }
});

test("em 320 px, não há rolagem lateral", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await scrollToPhase(page, 3);
  await expectOnlyOrange(page, 3);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});

test("com movimento reduzido, a cor muda sem transição e o círculo não cresce", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await scrollToPhase(page, 2);

  await expectOnlyOrange(page, 2);
  await expect(dot(page, 2)).toHaveCSS("scale", "none");
  const duration = await dot(page, 2).evaluate((element) => parseFloat(getComputedStyle(element).transitionDuration));
  expect(duration).toBeLessThan(0.001);
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("Produção fica laranja e a linha, inteira", async ({ page }) => {
    await page.goto("/");

    await expectOnlyOrange(page, last);
    await expect(dot(page, last)).toHaveCSS("scale", "none");
    for (let position = 0; position <= last; position++) {
      await expect(line(page, position)).toHaveCSS("background-image", /linear-gradient/);
    }
  });
});
