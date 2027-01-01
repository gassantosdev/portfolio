import { describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";

const getPostsForSitemap = vi.hoisted(() => vi.fn());

vi.mock("@/lib/sanity/fetch", () => ({ getPostsForSitemap }));
// O portfólio no sitemap tem teste próprio: aqui a lista de projetos fica vazia.
vi.mock("@/lib/projects", () => ({ projects: [] }));

const site = "https://gsantos.dev.br";

describe("sitemap", () => {
  it("lista o início, os serviços, as competências, o sobre, o blog e cada artigo", async () => {
    getPostsForSitemap.mockResolvedValue([
      { slug: "post-novo", publishedAt: "2030-02-01T12:00:00Z" },
      { slug: "post-antigo", publishedAt: "2030-01-01T12:00:00Z" },
    ]);
    const article = { changeFrequency: "monthly", priority: 0.7 };

    expect(await sitemap()).toEqual([
      { url: site, lastModified: expect.any(Date), changeFrequency: "monthly", priority: 1 },
      {
        url: `${site}/servicos`,
        lastModified: expect.any(Date),
        changeFrequency: "monthly",
        priority: 0.8,
      },
      {
        url: `${site}/competencias`,
        lastModified: expect.any(Date),
        changeFrequency: "monthly",
        priority: 0.8,
      },
      {
        url: `${site}/sobre`,
        lastModified: expect.any(Date),
        changeFrequency: "monthly",
        priority: 0.8,
      },
      {
        url: `${site}/privacidade`,
        lastModified: new Date("2027-01-01"),
        changeFrequency: "yearly",
        priority: 0.3,
      },
      {
        url: `${site}/blog`,
        lastModified: new Date("2030-02-01T12:00:00Z"),
        changeFrequency: "weekly",
        priority: 0.8,
      },
      { url: `${site}/blog/post-novo`, lastModified: new Date("2030-02-01T12:00:00Z"), ...article },
      {
        url: `${site}/blog/post-antigo`,
        lastModified: new Date("2030-01-01T12:00:00Z"),
        ...article,
      },
    ]);
  });

  it("mantém as páginas fixas sem artigos", async () => {
    getPostsForSitemap.mockResolvedValue([]);

    expect((await sitemap()).map((entry) => entry.url)).toEqual([
      site,
      `${site}/servicos`,
      `${site}/competencias`,
      `${site}/sobre`,
      `${site}/privacidade`,
      `${site}/blog`,
    ]);
  });
});
