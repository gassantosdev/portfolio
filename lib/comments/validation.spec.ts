import { describe, expect, it } from "vitest";
import { submitCommentSchema } from "@/lib/comments/validation";

const validInput = {
  postId: "post-1",
  body: "Comentário fictício",
};

describe("validação do envio de comentário", () => {
  it.each([undefined, "", "   "])("nome vazio (%j) vira nulo", (authorName) => {
    const result = submitCommentSchema.parse({ ...validInput, authorName });

    expect(result.authorName).toBeNull();
  });

  it("apara os espaços do nome e corta em 40 caracteres", () => {
    const result = submitCommentSchema.parse({ ...validInput, authorName: `  ${"a".repeat(50)}  ` });

    expect(result.authorName).toBe("a".repeat(40));
  });

  it("corta o comentário em 2000 caracteres", () => {
    const result = submitCommentSchema.parse({ ...validInput, body: "b".repeat(2500) });

    expect(result.body).toBe("b".repeat(2000));
  });

  it("mantém o texto, padroniza as quebras de linha e apara as pontas", () => {
    const body = "  2 < 3 && List<String>\r\n&copy;\rfim  ";

    expect(submitCommentSchema.parse({ ...validInput, body }).body).toBe(
      "2 < 3 && List<String>\n&copy;\nfim",
    );
  });

  it("conta cada quebra de linha como um caractere antes de cortar", () => {
    const body = `${"b\r\n".repeat(999)}fi`;

    expect(submitCommentSchema.parse({ ...validInput, body }).body).toBe(`${"b\n".repeat(999)}fi`);
  });

  it("recusa comentário com menos de 3 caracteres", () => {
    const result = submitCommentSchema.safeParse({ ...validInput, body: "ab" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Comentário muito curto.");
  });
});
