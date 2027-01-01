import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PostReferences } from "@/components/blog/PostReferences";
import { captureButtonClick } from "@/lib/analytics/track";
import type { PostReference } from "@/lib/sanity/types";

vi.mock("@/lib/analytics/track", () => ({ captureButtonClick: vi.fn() }));

const references: PostReference[] = [
  {
    _key: "a",
    title: "Livro fictício",
    kind: "book",
    note: "Nota fictícia",
    url: "https://exemplo.test/livro",
  },
  { _key: "b", title: "Fonte sem endereço" },
];

const toggle = () => screen.getByRole("button", { name: /Referências, fontes e estudos.*2/ });

describe("referências do artigo", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("abre e fecha com aria-expanded, registrando cada clique", () => {
    render(<PostReferences references={references} />);
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Livro fictício")).toBeNull();

    fireEvent.click(toggle());

    expect(toggle().getAttribute("aria-expanded")).toBe("true");
    const panel = document.getElementById(toggle().getAttribute("aria-controls")!);
    expect(panel?.textContent).toContain("Livro fictício");

    fireEvent.click(toggle());

    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Livro fictício")).toBeNull();
    expect(vi.mocked(captureButtonClick).mock.calls.map(([click]) => click.buttonLabel)).toEqual([
      "Expandir referências",
      "Recolher referências",
    ]);
  });

  it("mostra tipo, nota e link em outra aba; sem endereço, só o título", () => {
    render(<PostReferences references={references} />);
    fireEvent.click(toggle());

    const link = screen.getByRole("link", { name: "Livro fictício" });
    expect(link.getAttribute("href")).toBe("https://exemplo.test/livro");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(screen.getByText("Nota fictícia")).toBeDefined();
    expect(screen.getByText("Livro")).toBeDefined();
    expect(screen.getByText("Fonte sem endereço").closest("a")).toBeNull();
  });

  it("o botão responde ao mouse e ao clique como os demais", () => {
    render(<PostReferences references={references} />);

    expect(toggle().classList).toContain("button-feedback");
  });

  it("não aparece sem referências", () => {
    const { container } = render(<PostReferences references={[]} />);

    expect(container.innerHTML).toBe("");
  });
});
