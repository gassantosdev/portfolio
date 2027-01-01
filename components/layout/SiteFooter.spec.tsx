import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteFooter } from "@/components/layout/SiteFooter";

// O rodapé com projetos tem teste próprio: aqui a lista fica vazia, qualquer que seja a publicada.
vi.mock("@/lib/projects", () => ({ projects: [] }));

const footer = ()=> within(screen.getByRole("contentinfo"));

const column = (title: string) => {
  const heading = footer().getByRole("heading", { level: 2, name: title });

  return within(heading.parentElement as HTMLElement)
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);
};

describe("rodapé", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2031-06-15T12:00:00Z"));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("mostra a marca, o nome e a frase do design", () => {
    render(<SiteFooter />);

    expect(footer().getByRole("img", { name: "Símbolo de Gleydson Santos" })).toBeDefined();
    expect(footer().getByText("Gleydson Santos")).toBeDefined();
    expect(footer().getByText("Sistemas, integrações e IA para empresas.")).toBeDefined();
  });

  it("usa a base de 320 px do design no bloco do nome e da frase", () => {
    render(<SiteFooter />);

    const block = footer().getByText("Gleydson Santos").parentElement;

    expect(block?.classList.contains("flex-[1_1_320px]")).toBe(true);
  });

  it("tem as colunas e os links do design, sem Portfólio", () => {
    render(<SiteFooter />);

    expect(footer().getByRole("navigation", { name: "Rodapé" })).toBeDefined();
    expect(footer().getAllByRole("heading").map((heading) => heading.textContent)).toEqual([
      "Serviços",
      "Site",
      "Contato",
    ]);
    expect(column("Serviços")).toEqual([
      ["Sistemas sob medida", "/servicos#sob-medida"],
      ["Integrações", "/servicos#integracoes"],
      ["Painéis de gestão", "/servicos#paineis"],
      ["IA aplicada", "/servicos#ia-aplicada"],
    ]);
    expect(column("Site")).toEqual([
      ["Como o trabalho é feito", "/servicos#competencias"],
      ["Sobre", "/sobre"],
      ["Blog", "/blog"],
      ["Privacidade", "/privacidade"],
    ]);
    expect(column("Contato")).toEqual([
      ["gassantos.dev@gmail.com", "mailto:gassantos.dev@gmail.com?subject=Projeto"],
      ["LinkedIn", "https://www.linkedin.com/in/gassantosdev/"],
      ["GitHub", "https://github.com/gassantosdev"],
    ]);
  });

  it("põe os artigos recentes antes do contato", () => {
    render(<SiteFooter recentPosts={<div>bloco dos artigos</div>} />);

    const block = footer().getByText("bloco dos artigos");
    const contact = footer().getByRole("heading", { name: "Contato" });

    expect(block.compareDocumentPosition(contact)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('mostra o ano atual e "Voltar ao topo"', () => {
    render(<SiteFooter />);

    expect(
      footer().getByText("© 2031 Gleydson Santos. Serviços prestados pela G Santos Soluções Tecnológicas, CNPJ 44.623.610/0001-17."),
    ).toBeDefined();
    expect(footer().getByRole("link", { name: "Voltar ao topo" }).getAttribute("href")).toBe("#topo");
  });

  it("tem a malha decorativa atrás do conteúdo", () => {
    render(<SiteFooter />);

    const canvas = screen.getByRole("contentinfo").querySelector("canvas");
    expect(canvas?.getAttribute("aria-hidden")).toBe("true");
    expect(canvas?.className).toContain("pointer-events-none");
  });
});
