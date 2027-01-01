import { expect, test, type Locator, type Page } from "@playwright/test";
import { findSeriousViolations } from "./support/a11y";

const site = "https://gsantos.dev.br";

test("/servicos publica título, descrição, canônico e entra no sitemap", async ({ page, request }) => {
  await page.goto("/servicos");

  await expect(page).toHaveTitle("Sistemas sob medida, integrações e IA | Gleydson Santos");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Sistemas sob medida, integrações, painéis de gestão e IA aplicada, com Node.js, NestJS, TypeScript, PostgreSQL, AWS, React e Next.js.",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${site}/servicos`);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`<loc>${site}/servicos</loc>`);
});

const serviceNames = ["Sistemas sob medida", "Integrações", "Painéis de gestão", "IA aplicada"];

test("cada serviço do rodapé leva ao seu bloco", async ({ page }) => {
  await page.goto("/");

  for (const name of serviceNames) {
    await page.getByRole("contentinfo").getByRole("link", { name }).click();

    await expect(page).toHaveURL(/\/servicos#/);
    await expect(page.getByRole("heading", { level: 2, name })).toBeInViewport();
  }
});

test("cada serviço do início leva ao seu bloco", async ({ page }) => {
  for (const name of serviceNames) {
    await page.goto("/");
    await page.getByRole("main").getByRole("link", { name, exact: true }).click();

    await expect(page).toHaveURL(/\/servicos#/);
    await expect(page.getByRole("heading", { level: 2, name })).toBeInViewport();
  }
});

for (const { origin, area, name } of [
  { origin: "início", area: "main", name: "Ver como o trabalho é feito" },
  { origin: "rodapé", area: "contentinfo", name: "Como o trabalho é feito" },
] as const) {
  test(`o link do ${origin} leva à seção, com o título na tela`, async ({ page }) => {
    await page.goto("/");

    await page.getByRole(area).getByRole("link", { name }).click();

    await expect(page).toHaveURL(/\/servicos#competencias$/);
    const title = page.getByRole("heading", { level: 2, name: "Como o trabalho é feito" });
    await expect(title).toBeInViewport();
    await expect(title).toHaveCSS("opacity", "1");
  });
}

test("as perguntas frequentes abrem uma de cada vez, por clique e por teclado",async ({ page }) => {
  await page.goto("/servicos");
  const questions = page.getByRole("region", { name: "Perguntas frequentes" }).locator("details");
  const openQuestions = () =>
    questions.evaluateAll((items) => items.flatMap((item, index) => ((item as HTMLDetailsElement).open ? [index] : [])));

  expect(await openQuestions()).toEqual([0]);
  await expect(questions.nth(0).locator("p")).toBeVisible();
  await expect(questions.nth(1).locator("p")).toBeHidden();
  expect((await questions.nth(1).locator("summary").boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await questions.nth(1).locator("summary").click();
  await expect(questions.nth(1).locator("p")).toBeVisible();
  expect(await openQuestions()).toEqual([1]);

  await questions.nth(3).locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(questions.nth(3).locator("p")).toBeVisible();
  expect(await openQuestions()).toEqual([3]);

  await page.keyboard.press("Enter");
  await expect(questions.nth(3).locator("p")).toBeHidden();
  expect(await openQuestions()).toEqual([]);
});

const workAreas = (page: Page) =>
  page.getByRole("region", { name: "Como o trabalho é feito" }).locator("details");

const openIndexes = (items: Locator) =>
  items.evaluateAll((elements) =>
    elements.flatMap((element, index) => ((element as HTMLDetailsElement).open ? [index] : [])),
  );

test("as áreas de trabalho abrem uma de cada vez, por clique e por teclado", async ({ page }) => {
  await page.goto("/servicos");
  const areas = workAreas(page);
  const questions = page.getByRole("region", { name: "Perguntas frequentes" }).locator("details");

  await expect(areas).toHaveCount(4);
  expect(await openIndexes(areas)).toEqual([]);
  expect((await areas.nth(0).locator("summary").boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await areas.nth(0).locator("summary").click();
  await expect(areas.nth(0).getByRole("heading", { level: 4 }).first()).toBeVisible();
  expect(await openIndexes(areas)).toEqual([0]);

  await areas.nth(1).locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(areas.nth(1).getByRole("heading", { level: 4 }).first()).toBeVisible();
  expect(await openIndexes(areas)).toEqual([1]);
  expect(await openIndexes(questions)).toEqual([0]);

  await page.keyboard.press("Space");
  expect(await openIndexes(areas)).toEqual([]);
});

test("com movimento reduzido, a área abre na hora", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/servicos");
  const area = workAreas(page).first();

  // Clique e leitura no mesmo passo: com transição, a altura ainda estaria fechada.
  const heights = await area.evaluate((element: HTMLDetailsElement) => {
    const closed = element.getBoundingClientRect().height;
    element.querySelector("summary")!.click();
    return { closed, open: element.getBoundingClientRect().height };
  });

  expect(heights.open).toBeGreaterThan(heights.closed + 100);
});

for (const width of [320, 360]) {
  test(`em ${width} px, /servicos não tem rolagem lateral`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/servicos");

    await expect(page.getByRole("heading", { level: 1, name: "Serviços" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`em ${width} px, /servicos no tema ${theme} não tem violação séria`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/servicos");

      await expect(page.getByRole("heading", { level: 1, name: "Serviços" })).toBeVisible();
      expect(await findSeriousViolations(page)).toEqual([]);
    });

    test(`em ${width} px, cada área aberta no tema ${theme} cabe na tela e não tem violação séria`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/servicos");
      const areas = workAreas(page);
      await expect(areas).toHaveCount(4);

      for (const area of await areas.all()) {
        await area.locator("summary").click();
        await expect(area.getByRole("heading", { level: 4 }).first()).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
        expect(await findSeriousViolations(page)).toEqual([]);
      }
    });
  }
}
