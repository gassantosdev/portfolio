import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import BlogPostPage, { generateMetadata } from "./page";

const getPostBySlug = vi.hoisted(() => vi.fn());

vi.mock("@/lib/sanity/fetch", () => ({ getPostBySlug, getPostSlugs: vi.fn() }));
vi.mock("@/lib/comments/moderate", () => ({ getApprovedComments: vi.fn(async () => []) }));
vi.mock("@/sanity/env", () => ({
  isSanityConfigured: true,
  sanityProjectId: "projeto-ficticio",
  sanityDataset: "production",
}));

const url = "https://gsantos.dev.br/blog/um-post";
const post = {
  _id: "post-1",
  slug: "um-post",
  title: "Um post",
  excerpt: "Resumo fictício",
  publishedAt: "2030-01-01T12:00:00Z",
  ogImage: { asset: { _ref: "image-abc123-2000x1000-jpg", _type: "reference" }, alt: "Capa" },
  body: [],
};
const props = { params: Promise.resolve({ slug: "um-post" }) };

describe("metadados do artigo", () => {
  beforeEach(() => {
    getPostBySlug.mockReset().mockResolvedValue(post);
  });

  it("saem com título, descrição, canônico e imagem", async () => {
    const image = expect.stringMatching(
      /^https:\/\/cdn\.sanity\.io\/images\/projeto-ficticio\/production\/abc123-2000x1000\.jpg\?.*w=1200&h=630&fit=crop/,
    );

    expect(await generateMetadata(props)).toEqual({
      title: "Um post",
      description: "Resumo fictício",
      alternates: { canonical: url },
      openGraph: {
        type: "article",
        title: "Um post",
        description: "Resumo fictício",
        publishedTime: post.publishedAt,
        url,
        images: [{ url: image, alt: "Capa" }],
      },
      twitter: {
        card: "summary_large_image",
        title: "Um post",
        description: "Resumo fictício",
        images: [image],
      },
    });
  });

  it("usam a descrição padrão e nenhuma imagem quando o post não as tem", async () => {
    getPostBySlug.mockResolvedValue({ ...post, excerpt: undefined, ogImage: undefined });

    const metadata = await generateMetadata(props);

    expect(metadata.description).toBe("Artigo de Gleydson Santos");
    expect(metadata.openGraph?.images).toBeUndefined();
    expect(metadata.twitter?.images).toBeUndefined();
  });

  it.each([null, undefined])("post com o corpo %s não derruba a página", async (body) => {
    getPostBySlug.mockResolvedValue({ ...post, body });

    await expect(BlogPostPage(props)).resolves.toBeDefined();
  });

  it("falha de leitura mantém a página, com aviso amigável e sem 404", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    getPostBySlug.mockRejectedValue(new Error("detalhe técnico"));

    const markup = renderToStaticMarkup(await BlogPostPage(props));

    expect(markup).toContain("Não foi possível carregar este artigo agora.");
    expect(markup).toContain('href="/blog"');
    expect(markup).not.toContain("detalhe técnico");
    expect(await generateMetadata(props)).toEqual({
      title: "Artigo indisponível",
      alternates: { canonical: url },
    });
  });

  it("artigo inexistente dá 404", async () => {
    getPostBySlug.mockResolvedValue(null);

    expect(await generateMetadata(props)).toEqual({ title: "Post não encontrado" });
    await expect(BlogPostPage(props)).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
  });
});
