import { expect, test, type Page } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleShell } from "@/components/blog/ArticleShell";
import { CodeBlock } from "@/components/blog/CodeBlock";
import { CommentForm } from "@/components/blog/CommentForm";
import { CommentList } from "@/components/blog/CommentList";
import { PostTags } from "@/components/blog/PostTags";
import { ReferenceItem } from "@/components/blog/ReferenceItem";
import { findSeriousViolations } from "./support/a11y";

const longWord = "palavrafictícia".repeat(6);
const longLine = `const ${"nomeComprido".repeat(12)} = "valor fictício"; // comentário 42`;
const table = `| ${"coluna fictícia | ".repeat(10)}`;

const references = [
  { _key: "a", kind: "article" as const, title: longWord, url: "https://exemplo.test/artigo" },
  { _key: "b", kind: "article" as const, title: longWord, note: longWord },
];
const referenceList = createElement(
  "ol",
  null,
  references.map((reference) => createElement(ReferenceItem, { key: reference._key, reference })),
);

// Sem Sanity no e2e, os componentes reais, com dados fictícios, vão para uma página do site.
const markup = renderToStaticMarkup(
  createElement(
    ArticleShell,
    null,
    createElement(CodeBlock, { code: longLine, language: "typescript" }),
    createElement(CodeBlock, { code: table, language: "text" }),
    createElement(PostTags, { tags: [longWord] }),
    referenceList,
    createElement(CommentForm, { postId: "post-1", postSlug: "um-post", postTitle: "Um post" }),
    createElement(CommentList, {
      comments: [
        { id: "1", author_name: longWord, body: longWord, created_at: "2026-12-29T12:00:00-03:00" },
      ],
    }),
  ),
);

async function openArticle(page: Page) {
  // Sem os pacotes do site, o React não desfaz o conteúdo inserido; o axe continua rodando.
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/blog");
  await page.getByRole("main").evaluate((main, html) => {
    main.innerHTML = html;
  }, markup);
}

for (const width of [320, 360]) {
  for (const theme of ["light", "dark"] as const) {
    test(`em ${width} px, no tema ${theme}, só o código e a tabela rolam, no próprio bloco`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await openArticle(page);

      const pageOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(pageOverflow).toBeLessThanOrEqual(0);

      for (const block of await page.locator("pre").all()) {
        expect(await block.evaluate((pre) => pre.scrollWidth > pre.clientWidth)).toBe(true);
      }
      expect(await findSeriousViolations(page)).toEqual([]);
    });
  }
}

test("trocar o tema troca as cores do código", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await openArticle(page);
  const keyword = page.locator(".token.keyword").first();
  // Os tokens accent de app/globals.css, no claro e no escuro.
  await expect(keyword).toHaveCSS("color", "rgb(35, 80, 245)");

  await page.locator("html").evaluate((html) => html.setAttribute("data-theme", "dark"));

  await expect(keyword).toHaveCSS("color", "rgb(157, 178, 255)");
});
