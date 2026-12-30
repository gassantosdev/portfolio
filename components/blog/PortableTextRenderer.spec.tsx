import type { PortableTextBlock } from "@portabletext/react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PortableTextRenderer } from "@/components/blog/PortableTextRenderer";

vi.mock("@/sanity/env", () => ({
  isSanityConfigured: true,
  sanityProjectId: "projeto-ficticio",
  sanityDataset: "production",
}));

function block(key: string, text: string, extra: object = {}): PortableTextBlock {
  return {
    _type: "block",
    _key: key,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `${key}-s`, text, marks: [] }],
    ...extra,
  };
}

function linked(key: string, text: string, href: string) {
  return block(key, text, {
    markDefs: [{ _type: "link", _key: `${key}-l`, href }],
    children: [{ _type: "span", _key: `${key}-s`, text, marks: [`${key}-l`] }],
  });
}

const value = [
  block("a", "Título dois", { style: "h2" }),
  block("b", "Título três", { style: "h3" }),
  block("c", "Item com marcador", { listItem: "bullet", level: 1 }),
  block("d", "Item numerado", { listItem: "number", level: 1 }),
  block("e", "Uma citação", { style: "blockquote" }),
  linked("f", "Link externo", "https://exemplo.test"),
  linked("g", "Link interno", "/blog"),
  {
    _type: "image",
    _key: "h",
    asset: { _ref: "image-abc123-1200x675-jpg", _type: "reference" },
    alt: "Diagrama fictício",
    caption: "Legenda fictícia",
  },
  { _type: "code", _key: "i", code: "const total = 1;", language: "typescript" },
  { _type: "code", _key: "j", code: "texto simples", language: "text" },
] as PortableTextBlock[];

describe("texto do artigo", () => {
  afterEach(cleanup);

  it("exibe títulos, listas e citação", () => {
    const { container } = render(<PortableTextRenderer value={value} />);

    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Título dois");
    expect(screen.getByRole("heading", { level: 3 }).textContent).toBe("Título três");
    expect(container.querySelector("ul li")?.textContent).toBe("Item com marcador");
    expect(container.querySelector("ol li")?.textContent).toBe("Item numerado");
    expect(container.querySelector("blockquote")?.textContent).toBe("Uma citação");
  });

  it("abre em outra aba só o link externo", () => {
    render(<PortableTextRenderer value={value} />);
    const external = screen.getByRole("link", { name: "Link externo" });
    const internal = screen.getByRole("link", { name: "Link interno" });

    expect(external.getAttribute("href")).toBe("https://exemplo.test");
    expect(external.getAttribute("target")).toBe("_blank");
    expect(external.getAttribute("rel")).toBe("noopener noreferrer");
    expect(internal.getAttribute("target")).toBeNull();
  });

  it("exibe a imagem com legenda e o código", () => {
    const { container } = render(<PortableTextRenderer value={value} />);

    const image = screen.getByRole("img", { name: "Diagrama fictício" });
    expect(decodeURIComponent(image.getAttribute("src") ?? "")).toContain(
      "projeto-ficticio/production/abc123-1200x675.jpg",
    );
    expect(screen.getByText("Legenda fictícia")).toBeDefined();

    const code = [...container.querySelectorAll("code")].map((element) => element.textContent);
    expect(code).toEqual(["const total = 1;", "texto simples"]);
  });

  it("rola o código longo ou em forma de tabela dentro do próprio bloco, também pelo teclado", () => {
    const { container } = render(<PortableTextRenderer value={value} />);

    const blocks = [...container.querySelectorAll("pre")];
    expect(blocks).toHaveLength(2);
    for (const element of blocks) {
      expect(element.classList.contains("overflow-x-auto")).toBe(true);
      expect(element.getAttribute("tabindex")).toBe("0");
    }
  });

  it("aninha lista dentro de lista", () => {
    const nested = [
      block("a", "Item de fora", { listItem: "bullet", level: 1 }),
      block("b", "Item de dentro", { listItem: "number", level: 2 }),
      block("c", "Outro de fora", { listItem: "bullet", level: 1 }),
    ];
    const { container } = render(<PortableTextRenderer value={nested} />);

    expect(container.querySelectorAll(":scope > ul > li")).toHaveLength(2);
    expect(container.querySelector("ul > li > ol > li")?.textContent).toBe("Item de dentro");
  });

  it("segue exibindo o artigo quando há um bloco desconhecido", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const unknown = { _type: "blocoInexistente", _key: "x" } as unknown as PortableTextBlock;
    render(<PortableTextRenderer value={[unknown, block("a", "Depois do bloco")]} />);

    expect(screen.getByText("Depois do bloco")).toBeDefined();
  });

  it.each([null, undefined])("não quebra com o corpo %s", (body) => {
    const { container } = render(<PortableTextRenderer value={body} />);

    expect(container.textContent).toBe("");
  });
});
