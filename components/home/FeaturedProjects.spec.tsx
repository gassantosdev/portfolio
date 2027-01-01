import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import type { Project } from "@/lib/projects";

const project = (number: number): Project => ({
  name: `Projeto fictício ${number}`,
  product: `Produto fictício ${number}`,
  goal: `Objetivo fictício ${number}`,
  technologies: ["Tecnologia A", "Tecnologia B"],
  result: `Resultado fictício ${number}`,
  image: { src: `/ficticio-${number}.png`, alt: `Tela fictícia ${number}` },
});

const three = [1, 2, 3].map(project);

// O jsdom não calcula layout: cartões de 400 px com 24 px de vão, numa faixa de 465 px.
const STEP = 424;
const VIEWPORT = 465;

let reducedMotion = false;

function renderCarousel(projects: Project[] = three) {
  render(<FeaturedProjects projects={projects} />);
  const track = screen.getByRole("list");
  const scrollWidth = STEP * projects.length - 24;
  const scrollTo = vi.fn((options: ScrollToOptions) => scrollAt(options.left ?? 0));

  function scrollAt(left: number) {
    track.scrollLeft = Math.min(left, Math.max(0, scrollWidth - VIEWPORT));
    fireEvent.scroll(track);
  }

  Object.defineProperties(track, {
    scrollLeft: { value: 0, writable: true },
    clientWidth: { value: VIEWPORT },
    scrollWidth: { value: scrollWidth },
    scrollTo: { value: scrollTo },
  });
  Array.from(track.children).forEach((card, index) => {
    Object.defineProperty(card, "offsetLeft", { value: STEP * index });
  });

  return { track, scrollTo, scrollAt: (left: number) => act(() => scrollAt(left)) };
}

const previous = () => screen.getByRole("button", { name: "Projeto anterior" });
const next = () => screen.getByRole("button", { name: "Próximo projeto" });
const isOff = (button: HTMLElement) => button.getAttribute("aria-disabled") === "true";

describe("faixa de projetos", () => {
  beforeEach(() => {
    reducedMotion = false;
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: reducedMotion && query === "(prefers-reduced-motion: reduce)",
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("mostra cada projeto com imagem, nome, produto e tecnologias", () => {
    renderCarousel();

    expect(screen.getByRole("region", { name: "Portfólio" })).toBeDefined();
    const card = within(screen.getAllByRole("listitem")[0]);
    expect(card.getByRole("img", { name: "Tela fictícia 1" })).toBeDefined();
    expect(card.getByRole("heading", { level: 3, name: "Projeto fictício 1" })).toBeDefined();
    expect(card.getByText("Produto fictício 1")).toBeDefined();
    expect(card.getByText("Tecnologia A, Tecnologia B")).toBeDefined();
    expect(screen.getByRole("link", { name: "Ver os projetos em detalhe" }).getAttribute("href")).toBe(
      "/portfolio",
    );
  });

  it("marca o título da seção e cada cartão para surgir ao rolar", () => {
    renderCarousel();

    expect(screen.getByRole("heading", { level: 2 }).hasAttribute("data-reveal")).toBe(true);
    const cards = screen.getAllByRole("listitem");
    expect(cards.map((card) => card.hasAttribute("data-reveal"))).toEqual([true, true, true]);
  });

  it("usa só os três primeiros", () => {
    renderCarousel([1, 2, 3, 4].map(project));

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("1 de 3")).toBeDefined();
  });

  it("começa em 1 de 3, com a seta anterior desativada", () => {
    renderCarousel();

    expect(screen.getByText("1 de 3").getAttribute("aria-live")).toBe("polite");
    expect(isOff(previous())).toBe(true);
    expect(isOff(next())).toBe(false);
  });

  it("avança e volta pelas setas", () => {
    const { scrollTo } = renderCarousel();

    fireEvent.click(next());

    expect(scrollTo).toHaveBeenLastCalledWith({ left: STEP, behavior: "smooth" });
    expect(screen.getByText("2 de 3")).toBeDefined();
    expect(isOff(previous())).toBe(false);

    fireEvent.click(previous());

    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: "smooth" });
    expect(screen.getByText("1 de 3")).toBeDefined();
  });

  it("atualiza a posição ao rolar e desativa as setas nas pontas", () => {
    const { scrollAt, scrollTo } = renderCarousel();

    scrollAt(STEP);
    expect(screen.getByText("2 de 3")).toBeDefined();

    // O fim da rolagem vem antes do começo do último cartão.
    scrollAt(STEP * 2);
    expect(screen.getByText("3 de 3")).toBeDefined();
    expect(isOff(next())).toBe(true);
    expect(isOff(previous())).toBe(false);

    fireEvent.click(next());
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("com movimento reduzido, a troca é imediata", () => {
    reducedMotion = true;
    const { scrollTo } = renderCarousel();

    fireEvent.click(next());

    expect(scrollTo).toHaveBeenLastCalledWith({ left: STEP, behavior: "auto" });
  });

  it("a faixa pode ser rolada pelo teclado", () => {
    const { track } = renderCarousel();

    expect(track.getAttribute("tabindex")).toBe("0");
    expect(track.getAttribute("aria-label")).toBe("Projetos, role para o lado para ver todos");
  });

  it("com dois projetos, conta só os dois", () => {
    renderCarousel(three.slice(0, 2));

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    fireEvent.click(next());
    expect(screen.getByText("2 de 2")).toBeDefined();
    expect(isOff(next())).toBe(true);
  });

  it("com um projeto, ocupa a largura toda e não tem setas nem posição", () => {
    render(<FeaturedProjects projects={three.slice(0, 1)} />);

    expect(screen.getByRole("listitem").className).toContain("basis-full");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByText("1 de 1")).toBeNull();
    expect(screen.getByRole("list").hasAttribute("tabindex")).toBe(false);
  });

  it("sem projetos, não mostra nada", () => {
    const { container } = render(<FeaturedProjects projects={[]} />);

    expect(container.innerHTML).toBe("");
  });
});
