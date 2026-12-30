import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BlogPostPage from "./page";
import { stubSpeech } from "@/lib/hooks/speech-stub";

const getPostBySlug = vi.hoisted(() => vi.fn());

vi.mock("@/lib/sanity/fetch", () => ({ getPostBySlug, getPostSlugs: vi.fn() }));
vi.mock("@/lib/comments/moderate", () => ({ getApprovedComments: vi.fn(async () => []) }));
vi.mock("@/lib/analytics/track", () => ({
  captureButtonClick: vi.fn(),
  captureArticleSpeechControl: vi.fn(),
}));
vi.mock("@/components/analytics/TrackOnce", () => ({ TrackOnce: () => null }));
vi.mock("@/components/blog/CommentsSection", () => ({
  CommentsSection: () => <section data-testid="comentarios" />,
}));
vi.mock("@/sanity/env", () => ({
  isSanityConfigured: true,
  sanityProjectId: "projeto-ficticio",
  sanityDataset: "production",
}));

const post = {
  _id: "post-1",
  slug: "um-post",
  title: "Um post",
  excerpt: "Resumo fictício",
  publishedAt: "2026-06-30T12:00:00Z",
  topic: "IA",
  tags: ["etiqueta fictícia"],
  heroImage: {
    asset: { _ref: "image-abc123-2000x1000-jpg", _type: "reference" },
    alt: "Capa fictícia",
  },
  body: [
    {
      _type: "block",
      _key: "a",
      style: "normal",
      markDefs: [],
      children: [{ _type: "span", _key: "b", text: "Primeiro parágrafo", marks: [] }],
    },
  ],
  references: [{ _key: "r", title: "Referência fictícia" }],
};

async function renderArticle(overrides: object = {}) {
  getPostBySlug.mockResolvedValue({ ...post, ...overrides });
  return render(await BlogPostPage({ params: Promise.resolve({ slug: "um-post" }) }));
}

function expectInOrder(elements: Element[]) {
  elements.slice(1).forEach((element, index) => {
    const position = elements[index].compareDocumentPosition(element);
    expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
}

describe("página do artigo", () => {
  beforeEach(() => {
    getPostBySlug.mockReset();
    stubSpeech();
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("segue a ordem: voltar, topo, capa, texto, tags, referências e comentários", async () => {
    const { container } = await renderArticle();

    expectInOrder([
      screen.getByRole("link", { name: "Voltar ao blog" }),
      screen.getByRole("heading", { level: 1, name: "Um post" }),
      screen.getByText("Resumo fictício"),
      screen.getByRole("group", { name: "Controles de leitura em voz alta" }),
      container.querySelector("time")!,
      screen.getByRole("img", { name: "Capa fictícia" }),
      screen.getByText("Primeiro parágrafo"),
      screen.getByText("etiqueta fictícia"),
      screen.getByRole("button", { name: /Referências, fontes e estudos/ }),
      screen.getByTestId("comentarios"),
    ]);
  });

  it("mostra a data curta seguida do tema", async () => {
    const { container } = await renderArticle();

    const time = container.querySelector("time");
    expect(time?.textContent).toBe("30 jun 2026");
    expect(time?.getAttribute("datetime")).toBe(post.publishedAt);
    expect(time?.parentElement?.textContent).toBe("30 jun 2026, IA");
  });

  it("sem tema, mostra só a data", async () => {
    const { container } = await renderArticle({ topic: undefined });

    expect(container.querySelector("time")?.parentElement?.textContent).toBe("30 jun 2026");
  });

  it("aparece sem capa e sem resumo", async () => {
    await renderArticle({ heroImage: undefined, excerpt: undefined });

    expect(screen.getByRole("heading", { level: 1, name: "Um post" })).toBeDefined();
    expect(screen.queryByRole("img", { name: "Capa fictícia" })).toBeNull();
    expect(screen.queryByText("Resumo fictício")).toBeNull();
    expect(screen.getByText("Primeiro parágrafo")).toBeDefined();
  });

  it("sem tags, não deixa lista vazia", async () => {
    await renderArticle({ tags: [] });

    expect(screen.queryByRole("list", { name: "Tags" })).toBeNull();
  });
});
