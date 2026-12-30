import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CodeBlock } from "@/components/blog/CodeBlock";

const samples = [
  ["typescript", "const total: number = 1;\nexport default total;"],
  ["javascript", "const total = () => 1;"],
  ["js", "let total = 2;"],
  ["bash", 'echo "olá" && ls -la'],
  ["shell", "npm run build"],
  ["json", '{ "nome": "exemplo", "ativo": true }'],
  ["sql", "SELECT id FROM comments WHERE status = 'pending';"],
  ["text", "<b>texto</b> & simples"],
];

function renderCode(code: string, language?: string) {
  const { container } = render(<CodeBlock code={code} language={language} />);
  return container.querySelector("code");
}

describe("bloco de código", () => {
  afterEach(cleanup);

  it.each(samples)("mostra o código em %s", (language, code) => {
    expect(renderCode(code, language)?.textContent).toBe(code);
  });

  it.each(samples.filter(([language]) => language !== "text"))("colore o código em %s", (language, code) => {
    expect(renderCode(code, language)?.querySelector("span")).not.toBeNull();
  });

  it("não colore o texto simples", () => {
    expect(renderCode("const a = 1;", "text")?.querySelector("span")).toBeNull();
  });

  it.each([undefined, "", "cobol", "constructor", "__proto__"])(
    "mostra como texto a linguagem %j",
    (language) => {
      const code = renderCode("const total = 1;", language);

      expect(code?.textContent).toBe("const total = 1;");
      expect(code?.querySelector("span")).toBeNull();
    },
  );

  // Cor fixa no elemento não mudaria com o tema: ela vem das classes, em app/globals.css.
  it.each(samples)("deixa as cores do código em %s para o tema", (language, code) => {
    const container = renderCode(code, language)?.closest("pre")?.parentElement;
    const styled = [...(container?.querySelectorAll<HTMLElement>("[style]") ?? [])];

    expect(container?.querySelector("pre.blog-code")).not.toBeNull();
    expect(styled.filter((element) => element.style.color || element.style.background)).toEqual([]);
  });

  it("marca os trechos para o tema colorir", () => {
    const code = renderCode('const nome = "x";', "typescript");

    expect(code?.querySelector(".token.keyword")?.textContent).toBe("const");
    expect(code?.querySelector(".token.string")?.textContent).toBe('"x"');
  });
});
