import { expect, test, type Page } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BlogPostList } from "@/components/blog/BlogPostList";
import { findSeriousViolations } from "./support/a11y";
import { maxContrast } from "./support/mesh";

const site = "https://gsantos.dev.br";
const themes = ["light", "dark"] as const;
const longWord = "palavrafictícia".repeat(6);

const overflowOf = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test("/blog sem posts responde 200, avisa e mantém os metadados", async ({ page }) => {
  const response = await page.goto("/blog");

  expect(response?.status()).toBe(200);
  await expect(page.getByText("Nenhum artigo publicado ainda.")).toBeVisible();
  await expect(page).toHaveTitle("Blog de engenharia de software e IA | Gleydson Santos");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Artigos sobre engenharia de software, arquitetura, bancos de dados e IA no desenvolvimento.",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${site}/blog`);
});

for (const width of [320, 360]) {
  for (const theme of themes) {
    test(`em ${width} px, /blog no tema ${theme} cabe na tela e passa no axe`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/blog");

      await expect(page.getByRole("heading", { level: 1, name: "Blog" })).toBeVisible();
      expect(await overflowOf(page)).toBeLessThanOrEqual(0);
      expect(await findSeriousViolations(page)).toEqual([]);
    });
  }
}

// Sem Sanity no e2e, a lista com posts é o componente real, com dados fictícios,
// posto numa página do site para usar o CSS dele.
const listMarkup = renderToStaticMarkup(
  createElement(BlogPostList, {
    posts: (["Banco de dados", "Ferramentas", "Web", "IA"] as const).map((topic, index) => ({
      _id: String(index),
      slug: `artigo-ficticio-${index}`,
      title: index === 0 ? longWord : `Artigo fictício ${index}`,
      excerpt: index === 0 ? longWord : "Resumo fictício",
      publishedAt: "2030-01-10T12:00:00Z",
      date: "10 jan 2030",
      topic,
    })),
  }),
);

for (const width of [320, 360]) {
  for (const theme of themes) {
    test(`em ${width} px, a lista com posts no tema ${theme} cabe na tela e passa no axe`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      // Sem os pacotes do site, o React não desfaz o conteúdo inserido; o axe continua rodando.
      await page.route("**/*.js", (route) => route.abort());
      await page.goto("/blog");
      await page.getByRole("main").evaluate((main, html) => {
        main.innerHTML = html;
      }, listMarkup);

      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.getByRole("button", { name: "Banco de dados" })).toBeVisible();
      expect(await overflowOf(page)).toBeLessThanOrEqual(0);
      expect(await findSeriousViolations(page)).toEqual([]);
    });
  }
}

test("/blog tem a malha discreta no alto, à direita, sem invadir a esquerda", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/blog");
  const viewport = await page.evaluate(() => document.documentElement.clientWidth);
  const contrast = (from: number, to: number) =>
    maxContrast(page.getByRole("main"), "body", ({ x, y, width }) => ({
      x: x + width * from,
      y: y + 4,
      width: width * (to - from),
      height: 60,
    }));

  await expect.poll(() => contrast(0.9, 1)).toBeGreaterThan(0);
  expect(await contrast(0.9, 1)).toBeLessThanOrEqual(255 * (viewport < 1024 ? 0.075 : 0.15) + 1);
  expect(await contrast(0, 0.34)).toBe(0);
});
