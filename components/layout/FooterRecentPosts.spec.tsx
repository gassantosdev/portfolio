import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FooterRecentPosts } from "@/components/layout/FooterRecentPosts";

const sanity = vi.hoisted(() => ({ fetch: vi.fn(), isConfigured: true }));

vi.mock("@/lib/sanity/client", () => ({
  getSanityClient: () => (sanity.isConfigured ? { fetch: sanity.fetch } : null),
}));

const posts = [
  { _id: "3", slug: "terceiro", title: "Um título fictício bem comprido, que não cabe em uma linha" },
  { _id: "2", slug: "segundo", title: "Segundo" },
  { _id: "1", slug: "primeiro", title: "Primeiro" },
];

describe("artigos recentes do rodapé", () => {
  beforeEach(() => {
    sanity.isConfigured = true;
    sanity.fetch.mockReset().mockResolvedValue(posts);
  });

  afterEach(cleanup);

  it("pede os três mais novos, com a etiqueta posts", async () => {
    await FooterRecentPosts();

    const [query, params, options] = sanity.fetch.mock.calls[0];
    expect(query).toContain("order(publishedAt desc) [0...3]");
    expect(params).toEqual({});
    expect(options).toEqual({ next: { tags: ["posts"], revalidate: 3600 } });
  });

  it("mostra cada um com o título inteiro e o link", async () => {
    render(await FooterRecentPosts());

    expect(screen.getByRole("heading", { level: 2, name: "Artigos recentes" })).toBeDefined();
    expect(screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      [posts[0].title, "/blog/terceiro"],
      ["Segundo", "/blog/segundo"],
      ["Primeiro", "/blog/primeiro"],
    ]);
  });

  it("corta em uma linha só e mostra o título inteiro ao passar o mouse", async () => {
    render(await FooterRecentPosts());

    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("title")).toBe(link.textContent);
      expect(link.querySelector(".truncate")?.textContent).toBe(link.textContent);
    }
  });

  it.each([
    ["a leitura falha", () => sanity.fetch.mockRejectedValue(new Error("falha fictícia"))],
    ["não há posts", () => sanity.fetch.mockResolvedValue([])],
    ["a resposta vem nula", () => sanity.fetch.mockResolvedValue(null)],
    ["o Sanity não está configurado", () => (sanity.isConfigured = false)],
  ])("o bloco some quando %s", async (_case, arrange) => {
    arrange();

    await expect(FooterRecentPosts()).resolves.toBeNull();
  });

  it("descarta post sem título", async () => {
    sanity.fetch.mockResolvedValue([{ _id: "4", slug: "sem-titulo", title: null }, posts[1]]);

    render(await FooterRecentPosts());

    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(["Segundo"]);
  });
});
