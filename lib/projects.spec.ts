import { describe, expect, it } from "vitest";
import { projects, type Project } from "@/lib/projects";

/** Textos em branco ou com espaço a preencher, como "[Nome do projeto 1]". */
function invalidTexts(value: unknown): string[] {
  if (typeof value === "string") return value.trim() === "" || /\[.*\]/.test(value) ? [value] : [];
  if (Array.isArray(value)) return value.length === 0 ? ["lista vazia"] : value.flatMap(invalidTexts);
  return Object.values(value as object).flatMap(invalidTexts);
}

describe("projetos publicados", () => {
  it("não têm texto entre colchetes nem campo em branco", () => {
    expect(projects.flatMap(invalidTexts)).toEqual([]);
  });

  // Com a lista vazia, o teste acima passa sem olhar nada: este prova que a conferência funciona.
  it("a conferência acusa colchetes e campos em branco", () => {
    const unfinished: Project = {
      name: "[Nome do projeto 1]",
      product: " ",
      goal: "Objetivo fictício",
      technologies: [],
      result: "",
      image: { src: "/ficticio.png", alt: "[Tela do projeto]" },
    };

    expect(invalidTexts(unfinished)).toEqual([
      "[Nome do projeto 1]",
      " ",
      "lista vazia",
      "",
      "[Tela do projeto]",
    ]);
  });
});
