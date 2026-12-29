import type { PortableTextBlock } from "@portabletext/types";
import { describe, expect, it } from "vitest";
import { buildArticleSpeechText } from "@/lib/blog/speech-text";

function paragraph(key: string, text: string) {
  return {
    _type: "block",
    _key: key,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `${key}-span`, text, marks: [] }],
  } as PortableTextBlock;
}

const code = { _type: "code", _key: "c1", code: "const segredo = 1;" } as unknown as PortableTextBlock;
const image = { _type: "image", _key: "i1", caption: " Legenda da foto " } as unknown as PortableTextBlock;

describe("texto lido em voz alta", () => {
  it("junta título, resumo, corpo, legenda e referências, sem o código", () => {
    const text = buildArticleSpeechText(
      " Título ",
      " Resumo ",
      [paragraph("p1", "Primeiro parágrafo"), code, image],
      [
        {
          _key: "r1",
          title: "Livro fictício",
          kind: "book",
          note: "Capítulo 1",
          url: "https://exemplo.test/livro",
        },
      ],
    );

    expect(text).toBe(
      "Título. Resumo. Primeiro parágrafo\n\nLegenda da foto. " +
        "Referências, fontes e estudos. Livro fictício. Livro. Capítulo 1. https://exemplo.test/livro",
    );
    expect(text).not.toContain("segredo");
  });

  it("deixa de fora as partes vazias", () => {
    expect(buildArticleSpeechText("Título", "  ", [code], [])).toBe("Título");
  });
});
