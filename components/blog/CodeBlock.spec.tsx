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
    "não derruba a página com a linguagem %j",
    (language) => {
      expect(renderCode("const total = 1;", language)?.textContent).toBe("const total = 1;");
    },
  );
});
