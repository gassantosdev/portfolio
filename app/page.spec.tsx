import { cleanup, render, screen } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import type { Project } from "@/lib/projects";

vi.mock("@/lib/analytics/track", () => ({ captureButtonClick: vi.fn(), captureSectionViewed: vi.fn() }));
// A leitura dos posts é assíncrona e tem teste próprio.
vi.mock("@/components/home/RecentArticles", () => ({ RecentArticles: () => null }));

// Sem substituto, o início lê a lista publicada.
const fictitious = vi.hoisted(() => ({ projects: null as Project[] | null }));

vi.mock("@/lib/projects", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/projects")>();
  return {
    get projects() {
      return fictitious.projects ?? actual.projects;
    },
  };
});

const root = process.cwd();

function sourceFiles(folder: string): string[] {
  return readdirSync(join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(path) && !/\.spec\.tsx?$/.test(path) ? [path] : [];
  });
}

describe("página inicial", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  afterEach(() => {
    fictitious.projects = null;
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("tem as seções do design, na ordem", () => {
    render(<Home />);

    expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual([
      "Sinais de que a operação cresceu",
      "Do problema de negócio à produção",
    ]);
  });

  it("sem projetos, não tem título, faixa nem link do portfólio", () => {
    render(<Home />);

    expect(screen.queryByRole("heading", { name: "Portfólio" })).toBeNull();
    expect(screen.queryByRole("list", { name: /Projetos/ })).toBeNull();
    expect(screen.queryByRole("link", { name: "Ver os projetos em detalhe" })).toBeNull();
  });

  it("com projetos, mostra o portfólio depois das fases", () => {
    fictitious.projects = [
      {
        name: "Projeto fictício",
        product: "Produto fictício",
        goal: "Objetivo fictício",
        technologies: ["Tecnologia A"],
        result: "Resultado fictício",
        image: { src: "/ficticio.png", alt: "Tela fictícia" },
      },
    ];

    render(<Home />);

    expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual([
      "Sinais de que a operação cresceu",
      "Do problema de negócio à produção",
      "Portfólio",
    ]);
  });

  it("não mostra Expertise nem Trajetória", () => {
    const { container } = render(<Home />);

    for (const text of ["Expertise Técnica", "Trajetória", "Trinus Co", "Formação", "PrismaORM"]) {
      expect(container.textContent).not.toContain(text);
    }
    expect(container.querySelector("#expertise, #experiencia")).toBeNull();
  });

  it("não deixa componente sem uso", () => {
    const sources = [...sourceFiles("app"), ...sourceFiles("components"), ...sourceFiles("sanity")];
    const imports = sources.map((file) => readFileSync(join(root, file), "utf8")).join("\n");

    const unused = sourceFiles("components").filter((file) => {
      const specifier = relative(root, join(root, file)).replace(/\.tsx?$/, "");
      return !imports.includes(`"@/${specifier}"`);
    });

    expect(unused).toEqual([]);
  });
});
