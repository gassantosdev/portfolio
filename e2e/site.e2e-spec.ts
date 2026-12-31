import { expect, test, type Page } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CommentForm } from "@/components/blog/CommentForm";
import { CommentList } from "@/components/blog/CommentList";
import { findSeriousViolations } from "./support/a11y";

// O artigo vem do Sanity fictício de e2e/support/fake-sanity.mjs.
const articlePath = "/blog/artigo-ficticio";
const pages = ["/", "/servicos", "/competencias", "/sobre", "/privacidade", "/blog", articlePath, "/blog/admin"];
const widths = [320, 360, 768, 1024, 1280];

const longWord = "palavrafictícia".repeat(6);
const commentsMarkup = {
  form: renderToStaticMarkup(
    createElement(CommentForm, { postId: "post-1", postSlug: "um-post", postTitle: "Um post" }),
  ),
  list: renderToStaticMarkup(
    createElement(CommentList, {
      comments: [
        { id: "1", author_name: longWord, body: longWord, created_at: "2026-12-29T12:00:00-03:00" },
      ],
    }),
  ),
};

// A capa e a imagem do texto viriam da CDN do Sanity pelo otimizador do Next.
const pixel = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

/**
 * Deixa o artigo com todas as partes à vista: as referências abertas e, como o
 * banco fica desligado no e2e, o formulário e um comentário com dados fictícios.
 */
async function completeArticle(page: Page) {
  const references = page.getByRole("button", { name: /Referências, fontes e estudos/ });
  // O clique só vale depois que o React assume a página.
  await expect(async () => {
    if ((await references.getAttribute("aria-expanded")) !== "true") await references.click();
    await expect(references).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
  }).toPass();

  await page.getByRole("main").evaluate((main, { form, list }) => {
    const [unavailable, empty] = main.querySelectorAll("article > section:last-of-type > p");
    unavailable.outerHTML = form;
    empty.outerHTML = list;
  }, commentsMarkup);
}

// As larguras são definidas aqui: repetir por aparelho não acrescenta nada.
test.beforeEach(({ isMobile }) => {
  test.skip(isMobile, "as larguras já cobrem o celular");
});

for (const theme of ["light", "dark"] as const) {
  for (const path of pages) {
    test(`${path} no tema ${theme}, em todas as larguras`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.route("**/_next/image*", (route) =>
        route.fulfill({ body: pixel, contentType: "image/png" }),
      );

      for (const width of widths) {
        await test.step(`${width} px`, async () => {
          await page.setViewportSize({ width, height: 800 });
          const response = await page.goto(path);

          expect(response?.status()).toBe(200);
          if (path === articlePath) await completeArticle(page);
          await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
          await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow).toBeLessThanOrEqual(0);
          expect(await page.locator("body").innerText()).not.toMatch(/\[[^\]]*\]/);
          expect(await findSeriousViolations(page)).toEqual([]);
        });
      }
    });
  }
}

test("/portfolio continua 404 enquanto não há projetos", async ({ request }) => {
  const response = await request.get("/portfolio");

  expect(response.status()).toBe(404);
});

for (const path of ["/icon", "/opengraph-image"]) {
  test(`${path} responde uma imagem PNG`, async ({ request }) => {
    const response = await request.get(path);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  });
}
