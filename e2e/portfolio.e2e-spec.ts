import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProjectEntry } from "@/components/portfolio/ProjectEntry";
import { ProjectPages } from "@/components/portfolio/ProjectPages";
import { projects, type Project } from "@/lib/projects";
import { findSeriousViolations } from "./support/a11y";

// Vale para a lista publicada: vazia, a página não existe; com projetos, aparece em todo lugar.
test("/portfolio só existe quando há projetos", async ({ page, request }) => {
  const isPublished = projects.length > 0;
  const response = await page.goto("/portfolio");

  expect(response?.status()).toBe(isPublished ? 200 : 404);
  await expect(page.locator('link[rel="canonical"][href$="/portfolio"]')).toHaveCount(isPublished ? 1 : 0);
  expect((await (await request.get("/sitemap.xml")).text()).includes("/portfolio</loc>")).toBe(isPublished);

  await page.goto("/");
  // Conta também os links do menu fechado no celular.
  await expect(page.locator('header a[href="/portfolio"]')).toHaveCount(isPublished ? 1 : 0);
  await expect(page.locator('footer a[href="/portfolio"]')).toHaveCount(isPublished ? 1 : 0);
});

const longWord = "palavrafictícia".repeat(6);

const project = (number: number): Project => ({
  name: number === 1 ? longWord : `Projeto fictício ${number}`,
  product: longWord,
  goal: "Objetivo fictício, com uma frase de tamanho comum para ocupar mais de uma linha.",
  technologies: ["Tecnologia A", "Tecnologia B"],
  result: "Resultado fictício",
  image: { src: "/ficticio.png", alt: `Tela fictícia ${number}` },
});

// Sem projeto publicado, a lista real é renderizada aqui, com dados fictícios, e posta
// numa página do site para usar o CSS dele.
function renderList() {
  const entries = Array.from({ length: 11 }, (_, index) =>
    createElement(ProjectEntry, { key: index, project: project(index + 1) }),
  );

  return renderToStaticMarkup(createElement(ProjectPages, null, ...entries));
}

test.describe("lista com projetos fictícios", () => {
  // Sem os scripts do site, o React não desfaz o conteúdo inserido. O JavaScript
  // continua ligado porque o axe precisa dele.
  test.beforeEach(async ({ page }) => {
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
  });

  for (const width of [320, 360]) {
    for (const theme of ["light", "dark"] as const) {
      test(`em ${width} px, no tema ${theme}, cabe na tela e não tem violação séria`, async ({ page }) => {
        await page.setViewportSize({ width, height: 740 });
        await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
        await page.goto("/");
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await page.getByRole("main").evaluate((main, html) => {
          main.innerHTML = `<div class="px-6">${html}</div>`;
        }, renderList());
        await expect(page.getByText("Projetos 1 a 5 de 11")).toBeVisible();

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
        expect(await findSeriousViolations(page)).toEqual([]);
      });
    }
  }
});
