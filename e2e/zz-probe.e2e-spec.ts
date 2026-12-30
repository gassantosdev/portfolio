import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleHeader } from "@/components/blog/ArticleHeader";
import { ArticleShell } from "@/components/blog/ArticleShell";
import { CommentList } from "@/components/blog/CommentList";
import { PortableTextRenderer } from "@/components/blog/PortableTextRenderer";
import { PostTags } from "@/components/blog/PostTags";

// Sem Sanity no e2e, não há artigo publicado: os componentes reais são renderizados
// aqui, com dados fictícios, e postos numa página do site para usar o CSS dele.
const longWord = "palavrafictícia".repeat(6);
const createdAt = "2026-12-29T21:28:00-03:00";

function renderDatedComment() {
  const comments = createElement(CommentList, {
    comments: [
      { id: "1", author_name: "Pessoa Fictícia de Nome Comprido", body: "Olá", created_at: createdAt },
    ],
  });

  return renderToStaticMarkup(createElement(ArticleShell, null, comments));
}

function renderLongWords() {
  const header = createElement(ArticleHeader, {
    title: longWord,
    excerpt: longWord,
    publishedAt: createdAt,
    slug: "artigo-ficticio",
    speechText: "Texto fictício",
  });
  const tags = createElement(PostTags, { tags: [longWord] });
  const body = createElement(PortableTextRenderer, {
    value: [
      {
        _type: "block",
        _key: "a",
        style: "normal",
        markDefs: [],
        children: [
          { _type: "span", _key: "b", text: `${longWord} `, marks: [] },
          { _type: "span", _key: "c", text: longWord, marks: ["code"] },
        ],
      },
    ],
  });
  const comments = createElement(CommentList, {
    comments: [{ id: "2", author_name: longWord, body: longWord, created_at: createdAt }],
  });

  return renderToStaticMarkup(createElement(ArticleShell, null, header, body, tags, comments));
}

// Sem JavaScript, o React do site não desfaz o conteúdo inserido.
test.use({ javaScriptEnabled: false });

const cases = [
  { name: "comentário com data por extenso", render: renderDatedComment },
  { name: "artigo e comentário com palavra longa", render: renderLongWords },
];

for (const width of [320, 360]) {
  for (const { name, render } of cases) {
    test(`em ${width} px, ${name} não causa rolagem lateral`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.goto("/");
      await page.getByRole("main").evaluate((main, html) => {
        main.innerHTML = html;
      }, render());
      await expect(page.locator("time").last()).toContainText("29 de dezembro de 2026");

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );

      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}
