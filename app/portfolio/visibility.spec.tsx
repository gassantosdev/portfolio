import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/lib/projects";

const list = vi.hoisted(() => [] as Project[]);

vi.mock("@/lib/projects", () => ({ projects: list }));
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/lib/analytics/track", () => ({ captureButtonClick: vi.fn() }));
vi.mock("@/lib/sanity/fetch", () => ({ getPostsForSitemap: async () => [] }));

const fictitious: Project = {
  name: "Projeto fictício",
  product: "Produto fictício",
  goal: "Objetivo fictício",
  technologies: ["Tecnologia A"],
  result: "Resultado fictício",
  image: { src: "/ficticio.png", alt: "Tela fictícia" },
};

/** O menu e o rodapé são montados ao importar: cada caso importa de novo. */
async function renderSite(projects: Project[]) {
  list.push(...projects);
  const { SiteHeader } = await import("@/components/layout/SiteHeader");
  const { SiteFooter } = await import("@/components/layout/SiteFooter");
  const { default: sitemap } = await import("@/app/sitemap");

  render(
    <>
      <SiteHeader />
      <SiteFooter />
    </>,
  );

  return (await sitemap()).map((entry) => entry.url);
}

const linksIn = (navigation: string) =>
  within(screen.getByRole("navigation", { name: navigation }))
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);

const portfolio = ["Portfólio", "/portfolio"];
const url = "https://gsantos.dev.br/portfolio";

describe("portfólio no site", () => {
  beforeEach(() => {
    list.length = 0;
    vi.resetModules();
  });

  afterEach(cleanup);

  it("sem projetos, não está no menu, no rodapé nem no sitemap", async () => {
    const urls = await renderSite([]);

    expect(linksIn("Principal")).not.toContainEqual(portfolio);
    expect(linksIn("Rodapé")).not.toContainEqual(portfolio);
    expect(urls).not.toContain(url);
  });

  it("com um projeto, aparece depois de Competências e entra no sitemap", async () => {
    const urls = await renderSite([fictitious]);

    for (const navigation of ["Principal", "Rodapé"]) {
      const labels = linksIn(navigation).map(([label]) => label);
      expect(linksIn(navigation)).toContainEqual(portfolio);
      expect(labels.indexOf("Portfólio")).toBe(labels.indexOf("Competências") + 1);
    }
    expect(urls).toContain(url);
  });
});
