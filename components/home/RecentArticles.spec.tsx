import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RecentArticles } from "@/components/home/RecentArticles";

const sanity = vi.hoisted(() => ({ fetch: vi.fn(), isConfigured: true }));

vi.mock("@/lib/sanity/client", () => ({
  getSanityClient: () => (sanity.isConfigured ? { fetch: sanity.fetch } : null),
}));

const posts = [
  { slug: "terceiro", title: "Terceiro fictício", publishedAt: "2026-09-25T12:00:00Z" },
  { slug: "segundo", title: "Segundo fictício", publishedAt: "2026-09-23T12:00:00Z" },
  { slug: "primeiro", title: "Primeiro fictício", publishedAt: "2026-06-30T12:00:00Z" },
];

describe("artigos recentes do início", () => {
  beforeEach(() => {
    sanity.isConfigured = true;
    sanity.fetch.mockReset().mockResolvedValue(posts);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("pede os três mais novos, com a data", async () => {
    await RecentArticles();

    const [query] = sanity.fetch.mock.calls[0];
    expect(query).toContain("order(publishedAt desc) [0...3]");
    expect(query).toContain("publishedAt\n");
  });

  it("mostra cada um com data e link, do mais novo ao mais antigo", async () => {
    render(await RecentArticles());

    expect(screen.getByRole("region", { name: "Artigos recentes" })).toBeDefined();
    const shown = screen.getAllByRole("listitem").map((item) => {
      const link = within(item).getByRole("link");
      const time = item.querySelector("time");
      return [time?.textContent, time?.getAttribute("datetime"), link.textContent, link.getAttribute("href")];
    });
    expect(shown).toEqual([
      ["25 set 2026", posts[0].publishedAt, "Terceiro fictício", "/blog/terceiro"],
      ["23 set 2026", posts[1].publishedAt, "Segundo fictício", "/blog/segundo"],
      ["30 jun 2026", posts[2].publishedAt, "Primeiro fictício", "/blog/primeiro"],
    ]);
  });

  it("leva ao blog", async () => {
    render(await RecentArticles());

    expect(screen.getByRole("link", { name: "Ir para o blog" }).getAttribute("href")).toBe("/blog");
  });

  it("post sem data aparece sem ela", async () => {
    sanity.fetch.mockResolvedValue([{ slug: "sem-data", title: "Sem data", publishedAt: null }]);

    const { container } = render(<>{await RecentArticles()}</>);

    expect(screen.getByRole("link", { name: "Sem data" })).toBeDefined();
    expect(container.querySelector("time")).toBeNull();
  });

  it.each([
    ["a leitura falha", () => sanity.fetch.mockRejectedValue(new Error("falha fictícia"))],
    ["não há posts", () => sanity.fetch.mockResolvedValue([])],
    ["a resposta vem nula", () => sanity.fetch.mockResolvedValue(null)],
    ["o Sanity não está configurado", () => (sanity.isConfigured = false)],
  ])("a seção some quando %s", async (_case, arrange) => {
    arrange();

    await expect(RecentArticles()).resolves.toBeNull();
  });
});
