import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import BlogPage from "./page";

const reads = vi.hoisted(() => ({ getPostsPage: vi.fn(), getAllPostTags: vi.fn() }));

vi.mock("@/lib/sanity/fetch", () => reads);
vi.mock("@/components/analytics/TrackOnce", () => ({ TrackOnce: () => null }));
vi.mock("@/components/ui/SectionHeading", () => ({
  SectionHeading: ({ title }: { title: string }) => createElement("h1", null, title),
}));
vi.mock("@/components/blog/BlogPostList", () => ({
  BlogPostList: ({ availableTags }: { availableTags: string[] }) =>
    createElement("p", null, `lista de posts, ${availableTags.length} tags`),
}));

const unavailable = "Não foi possível carregar os artigos agora.";
const html = async () => renderToStaticMarkup(await BlogPage());

describe("página do blog", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    reads.getPostsPage.mockReset().mockResolvedValue({ posts: [], total: 1, hasMore: false });
    reads.getAllPostTags.mockReset().mockResolvedValue(["nest"]);
  });

  it("continua de pé, com aviso amigável, quando a leitura dos posts falha", async () => {
    reads.getPostsPage.mockRejectedValue(new Error("detalhe técnico"));

    const markup = await html();

    expect(markup).toContain("<h1>Blog</h1>");
    expect(markup).toContain(unavailable);
    expect(markup).not.toContain("detalhe técnico");
    expect(markup).not.toContain("Nenhum post publicado ainda.");
  });

  it("mostra os posts sem filtro de tags quando só as tags falham", async () => {
    reads.getAllPostTags.mockRejectedValue(new Error("detalhe técnico"));

    const markup = await html();

    expect(markup).toContain("lista de posts, 0 tags");
    expect(markup).not.toContain(unavailable);
  });
});
