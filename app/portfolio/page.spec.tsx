import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PortfolioPage, { generateMetadata } from "@/app/portfolio/page";
import type { Project } from "@/lib/projects";

const list = vi.hoisted(() => [] as Project[]);
const notFound = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("404");
  }),
);

vi.mock("@/lib/projects", () => ({ projects: list }));
vi.mock("next/navigation", () => ({ notFound }));

const project = (number: number): Project => ({
  name: `Projeto fictício ${number}`,
  product: `Produto fictício ${number}`,
  goal: `Objetivo fictício ${number}`,
  technologies: ["Tecnologia A", "Tecnologia B"],
  result: `Resultado fictício ${number}`,
  image: { src: `/ficticio-${number}.png`, alt: `Tela fictícia ${number}` },
});

function renderPage(total: number) {
  list.push(...Array.from({ length: total }, (_, index) => project(index + 1)));
  render(<PortfolioPage />);
}

const names = () => screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
const button = (name: string) => screen.getByRole("button", { name });
const isOff = (name: string) => button(name).getAttribute("aria-disabled") === "true";

let reducedMotion = false;
const scrollIntoView = vi.fn();

describe("página de portfólio", () => {
  beforeEach(() => {
    list.length = 0;
    reducedMotion = false;
    notFound.mockClear();
    scrollIntoView.mockClear();
    Element.prototype.scrollIntoView = scrollIntoView;
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: reducedMotion && query === "(prefers-reduced-motion: reduce)",
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("mostra o título, a apresentação e os dados de cada projeto", () => {
    renderPage(1);

    expect(screen.getByRole("heading", { level: 1, name: "Portfólio" })).toBeDefined();
    expect(
      screen.getByText("O problema de partida, o produto construído e o que mudou depois dele."),
    ).toBeDefined();
    const entry = within(screen.getByRole("listitem"));
    expect(entry.getByRole("img", { name: "Tela fictícia 1" })).toBeDefined();
    expect(entry.getByRole("heading", { level: 2, name: "Projeto fictício 1" })).toBeDefined();
    expect(entry.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "Produto",
      "Objetivo",
      "Tecnologias",
      "Resultado",
    ]);
    expect(entry.getAllByRole("definition").map((value) => value.textContent)).toEqual([
      "Produto fictício 1",
      "Objetivo fictício 1",
      "Tecnologia A, Tecnologia B",
      "Resultado fictício 1",
    ]);
  });

  it("marca cada projeto para surgir ao rolar, e não o título", () => {
    renderPage(2);

    const entries = screen.getAllByRole("listitem");
    expect(entries.map((entry) => entry.hasAttribute("data-reveal"))).toEqual([true, true]);
    expect(screen.getByRole("heading", { level: 1 }).closest("[data-reveal]")).toBeNull();
  });

  it("com seis, mostra cinco por página e a posição", () => {
    renderPage(6);

    expect(names()).toEqual([1, 2, 3, 4, 5].map((number) => `Projeto fictício ${number}`));
    expect(screen.getByText("Projetos 1 a 5 de 6").getAttribute("aria-live")).toBe("polite");

    fireEvent.click(button("Próxima página"));

    expect(names()).toEqual(["Projeto fictício 6"]);
    expect(screen.getByText("Projeto 6 de 6")).toBeDefined();

    fireEvent.click(button("Página anterior"));

    expect(screen.getByText("Projetos 1 a 5 de 6")).toBeDefined();
  });

  it("desativa as setas nas pontas e marca o número da página atual", () => {
    renderPage(6);
    const nav = within(screen.getByRole("navigation", { name: "Páginas do portfólio" }));
    const current = () =>
      nav
        .getAllByRole("button")
        .filter((item) => item.getAttribute("aria-current") === "page")
        .map((item) => item.textContent);

    expect(isOff("Página anterior")).toBe(true);
    expect(isOff("Próxima página")).toBe(false);
    expect(current()).toEqual(["1"]);

    fireEvent.click(button("Página 2"));

    expect(isOff("Página anterior")).toBe(false);
    expect(isOff("Próxima página")).toBe(true);
    expect(current()).toEqual(["2"]);
  });

  it("ao trocar de página, volta ao começo da lista", () => {
    renderPage(6);

    fireEvent.click(button("Página anterior"));
    fireEvent.click(button("Página 1"));
    expect(scrollIntoView).not.toHaveBeenCalled();

    fireEvent.click(button("Próxima página"));

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: "start", behavior: "smooth" });
    expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole("list", { name: "Projetos" }));
  });

  it("com movimento reduzido, a volta é imediata", () => {
    reducedMotion = true;
    renderPage(6);

    fireEvent.click(button("Página 2"));

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: "start", behavior: "auto" });
  });

  it.each([1, 5])("com %i, não tem setas, números nem posição", (total) => {
    renderPage(total);

    expect(screen.getAllByRole("listitem")).toHaveLength(total);
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByText(/ de \d/)).toBeNull();
  });

  it("com onze, a última página mostra só o que sobra", () => {
    renderPage(11);

    fireEvent.click(button("Página 3"));

    expect(names()).toEqual(["Projeto fictício 11"]);
    expect(screen.getByText("Projeto 11 de 11")).toBeDefined();
  });

  it("publica título, descrição e canônico", () => {
    list.push(project(1));

    expect(generateMetadata()).toMatchObject({
      title: { absolute: "Portfólio | Gleydson Santos" },
      description: "O problema de partida, o produto construído e o que mudou depois dele.",
      alternates: { canonical: "https://gsantos.dev.br/portfolio" },
    });
  });

  it("sem projetos, responde 404 e não publica metadados", () => {
    expect(() => render(<PortfolioPage />)).toThrow("404");
    expect(notFound).toHaveBeenCalled();
    expect(generateMetadata()).toEqual({});
  });
});
