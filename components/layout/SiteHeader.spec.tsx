import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { captureButtonClick } from "@/lib/analytics/track";

const route = vi.hoisted(() => ({ pathname: "/" }));

// O menu com projetos tem teste próprio: aqui a lista fica vazia, qualquer que seja a publicada.
vi.mock("@/lib/projects", () => ({ projects: [] }));
vi.mock("next/navigation",() => ({ usePathname: () => route.pathname }));
vi.mock("@/lib/analytics/track", () => ({ captureButtonClick: vi.fn() }));

const menu = () => within(screen.getByRole("navigation", { name: "Principal" }));

const currentItems = () =>
  menu()
    .getAllByRole("link")
    .filter((link) => link.hasAttribute("aria-current"))
    .map((link) => [link.textContent, link.getAttribute("aria-current")]);

describe("cabeçalho", () => {
  beforeEach(() => {
    route.pathname = "/";
    vi.mocked(captureButtonClick).mockClear();
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("mostra a marca com link para o início", () => {
    render(<SiteHeader />);

    const brand = screen.getByRole("link", { name: "Gleydson Santos" });

    expect(brand.getAttribute("href")).toBe("/");
  });

  it("tem os itens do design, na ordem, com o contato no fim e sem Portfólio", () => {
    render(<SiteHeader />);

    const items = menu()
      .getAllByRole("link")
      .map((link) => [link.textContent, link.getAttribute("href")]);

    expect(items).toEqual([
      ["Serviços", "/servicos"],
      ["Sobre", "/sobre"],
      ["Blog", "/blog"],
      ["Contato", "#contato"],
    ]);
  });

  it("mostra o contato como botão, e os outros itens como links", () => {
    render(<SiteHeader />);

    const outlined = menu()
      .getAllByRole("link")
      .filter((link) => link.classList.contains("button-feedback"))
      .map((link) => link.textContent);

    expect(outlined).toEqual(["Contato"]);
  });

  it("mantém o evento do clique no contato", () => {
    render(<SiteHeader />);

    fireEvent.click(menu().getByRole("link", { name: "Contato" }));

    expect(vi.mocked(captureButtonClick).mock.calls.map(([click]) => click)).toEqual([
      { buttonId: "nav_contato", buttonLabel: "Contato", location: "navigation", href: "#contato" },
    ]);
  });

  it.each([
    ["/servicos", [["Serviços", "page"]]],
    ["/blog", [["Blog", "page"]]],
    ["/blog/um-artigo", [["Blog", "true"]]],
    ["/", []],
  ])("em %s marca o item atual", (pathname, expected) => {
    route.pathname = pathname;

    render(<SiteHeader />);

    expect(currentItems()).toEqual(expected);
  });

  it("envia o evento do botão do menu ao abrir e ao fechar", () => {
    render(<SiteHeader />);

    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    fireEvent.click(screen.getByRole("button", { name: "Fechar menu" }));

    const sent = vi.mocked(captureButtonClick).mock.calls.map(([click]) => click);
    expect(sent).toEqual([
      { buttonId: "nav_mobile_menu", buttonLabel: "Abrir menu", location: "navigation" },
      { buttonId: "nav_mobile_menu", buttonLabel: "Fechar menu", location: "navigation" },
    ]);
  });
});
