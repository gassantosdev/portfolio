import { cleanup, render, screen } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";

vi.mock("@/lib/analytics/track", () => ({ captureButtonClick: vi.fn(), captureSectionViewed: vi.fn() }));
// A leitura dos posts é assíncrona e tem teste próprio.
vi.mock("@/components/home/RecentArticles", () => ({ RecentArticles: () => null }));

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
