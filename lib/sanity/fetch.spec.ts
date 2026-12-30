import { beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import type { PostTopic } from "@/lib/blog/topics";
import type { Post, PostListItem } from "@/lib/sanity/types";
import {
  postBySlugQuery,
  postsByIdsQuery,
  postsPaginatedQuery,
  postsSitemapQuery,
  postSlugsQuery,
  postTagsQuery,
} from "@/lib/sanity/queries";

const sanity = vi.hoisted(() => ({ fetch: vi.fn(), createClient: vi.fn() }));

vi.mock("next-sanity", () => ({ createClient: sanity.createClient }));

async function loadFetch(projectId: string | undefined) {
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", projectId);
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", undefined);
  return import("@/lib/sanity/fetch");
}

describe("leitura do Sanity", () => {
  beforeEach(() => {
    vi.resetModules();
    sanity.fetch.mockReset();
    sanity.createClient.mockReset().mockReturnValue({ fetch: sanity.fetch });
  });

  describe("sem projeto configurado", () => {
    it("cada função devolve vazio ou nulo, sem consultar", async () => {
      const reads = await loadFetch(undefined);

      expect(await reads.getPostsPage({ page: 2, limit: 5 })).toEqual({
        posts: [],
        total: 0,
        page: 2,
        limit: 5,
        hasMore: false,
      });
      expect(await reads.getPostBySlug("um-post")).toBeNull();
      expect(await reads.getAllPostTags()).toEqual([]);
      expect(await reads.getPostSlugs()).toEqual([]);
      expect(await reads.getPostsForSitemap()).toEqual([]);
      expect(await reads.getPostPathsByIds(["id-1"])).toEqual({});
      expect(sanity.fetch).not.toHaveBeenCalled();
    });
  });

  describe("com projeto configurado", () => {
    it("cria o cliente com o projeto, o dataset padrão e a CDN", async () => {
      await loadFetch("projeto-ficticio");

      expect(sanity.createClient).toHaveBeenCalledWith({
        projectId: "projeto-ficticio",
        dataset: "production",
        apiVersion: "2024-01-01",
        useCdn: true,
      });
    });

    it("pagina os posts com a etiqueta posts", async () => {
      const { getPostsPage } = await loadFetch("projeto-ficticio");
      sanity.fetch.mockResolvedValue({ posts: [{ _id: "1" }], total: 3 });

      const result = await getPostsPage({ page: 1, limit: 1, title: " Nest ", tag: " node " });

      expect(sanity.fetch).toHaveBeenCalledWith(
        postsPaginatedQuery,
        { titlePattern: "*nest*", filterTag: "node", start: 1, end: 2 },
        { next: { tags: ["posts"] } },
      );
      expect(result).toEqual({ posts: [{ _id: "1" }], total: 3, page: 1, limit: 1, hasMore: true });
    });

    it("usa a primeira página com 20 posts e sem filtro por padrão", async () => {
      const { getPostsPage } = await loadFetch("projeto-ficticio");
      sanity.fetch.mockResolvedValue({ posts: [], total: 0 });

      await getPostsPage({});

      expect(sanity.fetch).toHaveBeenCalledWith(
        postsPaginatedQuery,
        { titlePattern: "", filterTag: "", start: 0, end: 20 },
        { next: { tags: ["posts"] } },
      );
    });

    it("lê o artigo com a etiqueta do próprio post", async () => {
      const { getPostBySlug } = await loadFetch("projeto-ficticio");
      sanity.fetch.mockResolvedValue({ _id: "1" });

      expect(await getPostBySlug("um-post")).toEqual({ _id: "1" });
      expect(sanity.fetch).toHaveBeenCalledWith(
        postBySlugQuery,
        { slug: "um-post" },
        { next: { tags: ["post:um-post"] } },
      );
    });

    it("pede o tema na lista e no artigo", () => {
      expect(postsPaginatedQuery).toMatch(/\btags,\s+topic\b/);
      expect(postBySlugQuery).toMatch(/\btags,\s+topic,/);
      expectTypeOf<PostListItem["topic"]>().toEqualTypeOf<PostTopic | undefined>();
      expectTypeOf<Post["topic"]>().toEqualTypeOf<PostTopic | undefined>();
    });

    it("mantém o tema da lista e descarta o que está fora dela", async () => {
      const { getPostsPage, getPostBySlug } = await loadFetch("projeto-ficticio");
      sanity.fetch.mockResolvedValueOnce({
        posts: [
          { _id: "1", topic: "Banco de dados" },
          { _id: "2", topic: "Culinária" },
          { _id: "3", topic: null },
          { _id: "4" },
        ],
        total: 4,
      });

      const { posts } = await getPostsPage({});

      expect(posts.map((post) => post.topic)).toEqual([
        "Banco de dados",
        undefined,
        undefined,
        undefined,
      ]);
      expect(posts.map((post) => post._id)).toEqual(["1", "2", "3", "4"]);

      sanity.fetch.mockResolvedValueOnce({ _id: "1", topic: "IA" });
      expect((await getPostBySlug("um-post"))?.topic).toBe("IA");

      sanity.fetch.mockResolvedValueOnce({ _id: "2", topic: ["Web"] });
      expect((await getPostBySlug("outro-post"))?.topic).toBeUndefined();

      sanity.fetch.mockResolvedValueOnce(null);
      expect(await getPostBySlug("sem-post")).toBeNull();
    });

    it("lê as tags com a etiqueta posts e descarta as vazias", async () => {
      const { getAllPostTags } = await loadFetch("projeto-ficticio");
      sanity.fetch.mockResolvedValue(["nest", "", "node"]);

      expect(await getAllPostTags()).toEqual(["nest", "node"]);
      expect(sanity.fetch).toHaveBeenCalledWith(postTagsQuery, {}, { next: { tags: ["posts"] } });
    });

    it("lê os slugs e o sitemap com as consultas próprias, sem etiqueta", async () => {
      const { getPostSlugs, getPostsForSitemap } = await loadFetch("projeto-ficticio");
      const rows = [{ slug: "um-post", publishedAt: "2030-01-01" }, { slug: "" }];
      sanity.fetch.mockResolvedValue(rows);

      expect(await getPostSlugs()).toEqual(["um-post"]);
      expect(sanity.fetch).toHaveBeenLastCalledWith(postSlugsQuery);
      expect(await getPostsForSitemap()).toEqual(rows);
      expect(sanity.fetch).toHaveBeenLastCalledWith(postsSitemapQuery);
    });

    it("uma falha nos slugs ou nos endereços devolve vazio, sem derrubar o build nem o admin", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const { getPostSlugs, getPostPathsByIds } = await loadFetch("projeto-ficticio");
      sanity.fetch.mockRejectedValue(new Error("detalhe técnico"));

      expect(await getPostSlugs()).toEqual([]);
      expect(await getPostPathsByIds(["a"])).toEqual({});
    });

    it("busca os endereços dos posts por id, sem repetir", async () => {
      const { getPostPathsByIds } = await loadFetch("projeto-ficticio");
      sanity.fetch.mockResolvedValue([
        { _id: "a", slug: "post-a", title: "Post A" },
        { _id: "b", slug: "", title: "Sem endereço" },
      ]);

      expect(await getPostPathsByIds(["a", "a", "", "b"])).toEqual({
        a: { slug: "post-a", title: "Post A" },
      });
      expect(sanity.fetch).toHaveBeenCalledWith(postsByIdsQuery, { ids: ["a", "b"] });
    });
  });
});
