import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const paths = ["/", "/blog"];

for (const path of paths) {
  test(`${path} termina com o contato e o rodapé`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator("#contato")).toHaveCount(1);
    await expect(page.getByRole("heading", { name: "Contato para projetos" })).toBeVisible();
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    // Sem Sanity no e2e, o bloco dos artigos não aparece.
    await expect(page.getByRole("heading", { name: "Artigos recentes" })).toHaveCount(0);
  });
}

test("/blog/admin não mostra o contato nem o rodapé", async ({ page }) => {
  await page.goto("/blog/admin");

  await expect(page.locator("#contato")).toHaveCount(0);
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
});

for (const width of [320, 360, 1280]) {
  test(`em ${width} px, o fim da página cabe na tela e os alvos têm 44 px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/blog");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const targets = page.locator("#contato, footer").locator("a, button");
    for (const target of await targets.all()) {
      const box = await target.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }

    const columns = page.getByRole("navigation", { name: "Rodapé" }).locator(":scope > div");
    const lefts = await columns.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().left));
    // No celular as colunas empilham; na tela larga ficam lado a lado.
    expect(new Set(lefts).size).toBe(width < 640 ? 1 : lefts.length);
  });
}

test('"Voltar ao topo" leva ao cabeçalho', async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Voltar ao topo" }).click();

  await expect(page).toHaveURL("/#topo");
  await expect(page.getByRole("banner")).toBeInViewport();
});

test("copiar o e-mail avisa o resultado", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");

  // Antes de a página ficar interativa o clique se perde; por isso a nova tentativa.
  await expect(async () => {
    await page.getByRole("button", { name: "Copiar e-mail" }).click();
    await expect(page.locator("#contato").getByRole("status")).toHaveText("E-mail copiado", { timeout: 1_000 });
  }).toPass();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("gassantos.dev@gmail.com");
});

for (const theme of ["light", "dark"] as const) {
  test(`cabeçalho, contato e rodapé no tema ${theme} não têm violação séria`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/");

    const { violations } = await new AxeBuilder({ page })
      .include("header")
      .include("#contato")
      .include("footer")
      .analyze();

    expect(violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
  });
}
