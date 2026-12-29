import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { postBySlugQuery, postsPaginatedQuery } from "@/lib/sanity/queries";

// Cliente real: só o fetch global é simulado, então nada sai para a rede.
const fetchMock = vi.fn<typeof fetch>();

const endpoint =
  "https://projeto-ficticio.apicdn.sanity.io/v2024-01-01/data/query/dataset-ficticio";

function respondWith(result: unknown) {
  fetchMock.mockResolvedValue(Response.json({ result }));
}

function sentRequest() {
  expect(fetchMock).toHaveBeenCalledOnce();
  const [input, init] = fetchMock.mock.calls[0];
  const url = new URL(String(input));
  const params = Object.fromEntries(
    [...url.searchParams]
      .filter(([name]) => name.startsWith("$"))
      .map(([name, value]) => [name.slice(1), JSON.parse(value) as unknown]),
  );

  return {
    endpoint: `${url.origin}${url.pathname}`,
    query: url.searchParams.get("query"),
    params,
    next: (init as RequestInit & { next?: unknown }).next,
  };
}

describe("requisições do Sanity no servidor do Next", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "projeto-ficticio");
    vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "dataset-ficticio");
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("pede a página de posts à CDN com a etiqueta posts", async () => {
    const { getPostsPage } = await import("@/lib/sanity/fetch");
    respondWith({ posts: [{ _id: "1" }], total: 3 });

    const result = await getPostsPage({ page: 1, limit: 1, title: " Nest ", tag: " node " });

    expect(result).toEqual({ posts: [{ _id: "1" }], total: 3, page: 1, limit: 1, hasMore: true });
    expect(sentRequest()).toEqual({
      endpoint,
      query: postsPaginatedQuery,
      params: { titlePattern: "*nest*", filterTag: "node", start: 1, end: 2 },
      next: { tags: ["posts"] },
    });
  });

  it("pede o artigo à CDN com a etiqueta do próprio post", async () => {
    const { getPostBySlug } = await import("@/lib/sanity/fetch");
    respondWith({ _id: "1", slug: "um-post" });

    expect(await getPostBySlug("um-post")).toEqual({ _id: "1", slug: "um-post" });
    expect(sentRequest()).toEqual({
      endpoint,
      query: postBySlugQuery,
      params: { slug: "um-post" },
      next: { tags: ["post:um-post"] },
    });
  });
});
