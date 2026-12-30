import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BlogPage, { metadata } from "@/app/blog/page";
import type { PostListItem } from "@/lib/sanity/types";

const reads = vi.hoisted(() => ({ getPostList: vi.fn() }));
const captureSafe = vi.hoisted(() => vi.fn());

vi.mock("@/lib/sanity/fetch", () => reads);
vi.mock("@/lib/analytics/posthog-client", () => ({ captureSafe }));

const post = (id: string, data: Partial<PostListItem>): PostListItem => ({
  _id: id,
  slug: `post-${id}`,
  title: `Título ${id}`,
  publishedAt: "2030-01-10T12:00:00Z",
  ...data,
});

const posts: PostListItem[] = [
  post("a", {
    title: "Migração de dados",
    excerpt: "Resumo fictício A",
    publishedAt: "2030-09-25T12:00:00Z",
    topic: "Banco de dados",
  }),
  post("b", { title: "Migração de ferramentas", topic: "Ferramentas", publishedAt: "2030-09-23T12:00:00Z" }),
  post("c", { title: "Sem tema por enquanto", publishedAt: "2030-06-30T12:00:00Z" }),
];

const emptyMessage = "Nenhum artigo publicado ainda.";
const notFound = "Nenhum artigo com esse título. Tente outra palavra ou escolha “Todos”.";

async function renderPage() {
  render(await BlogPage());
}

const titles = () =>
  screen.queryAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
const search = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox", { name: "Buscar por título" }), {
    target: { value },
  });
const topicButton = (name: string) => screen.getByRole("button", { name });
const events = (name: string) =>
  captureSafe.mock.calls.filter(([event]) => event === name).map(([, properties]) => properties);
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("página do blog", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    captureSafe.mockReset();
    reads.getPostList.mockReset().mockResolvedValue(posts);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("mostra o título e a apresentação do design", async () => {
    await renderPage();

    expect(screen.getByRole("heading", { level: 1, name: "Blog" })).toBeDefined();
    expect(
      screen.getByText("O que muda na tecnologia e o que isso significa para quem constrói sistemas."),
    ).toBeDefined();
  });

  it("lista data, tema, título e resumo, na ordem recebida, com links para o artigo", async () => {
    await renderPage();

    const [first, , last] = screen.getAllByRole("listitem");
    expect(titles()).toEqual(posts.map((item) => item.title));
    expect(within(first).getByText("25 set 2030").getAttribute("datetime")).toBe(
      "2030-09-25T12:00:00Z",
    );
    expect(within(first).getByText("Banco de dados")).toBeDefined();
    expect(within(first).getByText("Resumo fictício A")).toBeDefined();
    expect(last.textContent).toBe("30 jun 2030Sem tema por enquanto");
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/blog/post-a",
      "/blog/post-b",
      "/blog/post-c",
    ]);
  });

  it("mostra Todos e só os temas com post, com o botão ativo em aria-pressed", async () => {
    await renderPage();

    const buttons = within(screen.getByRole("group", { name: "Temas" })).getAllByRole("button");
    const pressed = () => buttons.map((button) => button.getAttribute("aria-pressed"));
    expect(buttons.map((button) => button.textContent)).toEqual([
      "Todos",
      "Banco de dados",
      "Ferramentas",
    ]);
    expect(pressed()).toEqual(["true", "false", "false"]);

    fireEvent.click(topicButton("Ferramentas"));

    expect(pressed()).toEqual(["false", "false", "true"]);
    expect(titles()).toEqual(["Migração de ferramentas"]);

    fireEvent.click(topicButton("Todos"));

    expect(titles()).toHaveLength(3);
  });

  it("sem nenhum tema preenchido, não mostra os botões", async () => {
    reads.getPostList.mockResolvedValue([post("c", {})]);

    await renderPage();

    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("busca sem diferenciar acento nem maiúscula e combina com o tema", async () => {
    await renderPage();

    search("MIGRACAO");
    expect(titles()).toEqual(["Migração de dados", "Migração de ferramentas"]);

    fireEvent.click(topicButton("Banco de dados"));
    expect(titles()).toEqual(["Migração de dados"]);

    search("ferramentas");
    expect(titles()).toEqual([]);
  });

  it("quando nada é encontrado, anuncia a mensagem do design", async () => {
    await renderPage();
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("");

    search("nada disso");

    expect(status.textContent).toBe(notFound);
  });

  it("emite blog_list_viewed com o total", async () => {
    await renderPage();

    expect(events("blog_list_viewed")).toEqual([{ total_posts: 3 }]);
    expect(events("blog_filter_applied")).toEqual([]);
  });

  it("emite blog_post_clicked com as mesmas propriedades", async () => {
    await renderPage();
    const link = screen.getByRole("link", { name: "Migração de dados" });
    link.addEventListener("click", (event) => event.preventDefault());

    fireEvent.click(link);

    expect(events("blog_post_clicked")).toEqual([
      {
        post_id: "a",
        post_slug: "post-a",
        post_title: "Migração de dados",
        source: "blog_list_card",
      },
    ]);
  });

  it("emite blog_filter_applied na busca depois de 300 ms, no tema e ao limpar", async () => {
    await renderPage();

    search("mig");
    wait(200);
    search("migra");
    wait(299);
    expect(events("blog_filter_applied")).toEqual([]);

    wait(1);
    search("");
    wait(300);
    fireEvent.click(topicButton("Ferramentas"));
    fireEvent.click(topicButton("Todos"));

    const empty = { query: undefined, tag: undefined };
    expect(events("blog_filter_applied")).toEqual([
      { ...empty, filter_type: "search", query: "migra" },
      { ...empty, filter_type: "clear" },
      { ...empty, filter_type: "tag", tag: "Ferramentas" },
      { ...empty, filter_type: "clear" },
    ]);
  });

  it("mantém título, descrição e canônico", () => {
    expect(metadata).toMatchObject({
      title: { absolute: "Blog de engenharia de software e IA | Gleydson Santos" },
      description: "Artigos sobre engenharia de software, arquitetura, bancos de dados e IA no desenvolvimento.",
      alternates: { canonical: "https://gsantos.dev.br/blog" },
    });
  });

  it("sem posts, avisa que não há artigo e conta zero", async () => {
    reads.getPostList.mockResolvedValue([]);

    await renderPage();

    expect(screen.getByText(emptyMessage)).toBeDefined();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(events("blog_list_viewed")).toEqual([{ total_posts: 0 }]);
  });

  it("com falha do Sanity, mostra o mesmo aviso, sem o detalhe nem o evento", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    reads.getPostList.mockRejectedValue(new Error("detalhe técnico"));

    await renderPage();

    expect(screen.getByRole("heading", { level: 1, name: "Blog" })).toBeDefined();
    expect(screen.getByText(emptyMessage)).toBeDefined();
    expect(document.body.textContent).not.toContain("detalhe técnico");
    expect(events("blog_list_viewed")).toEqual([]);
  });
});
