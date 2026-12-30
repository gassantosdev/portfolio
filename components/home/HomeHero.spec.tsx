import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HomeHero } from "@/components/home/HomeHero";
import { captureButtonClick } from "@/lib/analytics/track";

vi.mock("@/lib/analytics/track", () => ({ captureButtonClick: vi.fn() }));

describe("hero do início", () => {
  beforeEach(() => {
    vi.mocked(captureButtonClick).mockClear();
    // Sem suporte a canvas: a hero tem de aparecer do mesmo jeito.
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("tem um único h1 com o nome e a frase", () => {
    render(<HomeHero />);

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings.map((heading) => heading.textContent)).toEqual(["Gleydson Santos"]);
    expect(screen.getByText("Sistemas, integrações e IA para empresas.")).toBeDefined();
  });

  it("leva ao contato e aos serviços", () => {
    render(<HomeHero />);

    expect(screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Falar sobre um projeto", "#contato"],
      ["Conhecer os serviços", "/servicos"],
    ]);
  });

  it("mostra o símbolo com nome acessível e as legendas", () => {
    render(<HomeHero />);

    const name =
      "Um traço único em forma de infinito. A volta da esquerda é o produto, a da direita é o código.";
    expect(screen.getByRole("img", { name })).toBeDefined();
    for (const text of ["Produto", "o que construir e por quê", "Código", "como construir e manter"]) {
      expect(screen.getByText(text)).toBeDefined();
    }
  });

  it("registra o clique nos dois links", () => {
    render(<HomeHero />);

    for (const link of screen.getAllByRole("link")) {
      link.addEventListener("click", (event) => event.preventDefault());
      fireEvent.click(link);
    }

    const sent = vi.mocked(captureButtonClick).mock.calls.map(([click]) => [click.buttonId, click.location]);
    expect(sent).toEqual([
      ["hero_contato", "hero"],
      ["hero_servicos", "hero"],
    ]);
  });
});
