import { describe, expect, it } from "vitest";
import { submitCommentSchema } from "@/lib/comments/validation";

const validInput = {
  postId: "post-1",
  postSlug: "um-post",
  postTitle: "Um post",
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

  it("recusa comentário com menos de 3 caracteres", () => {
    const result = submitCommentSchema.safeParse({ ...validInput, body: "ab" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Comentário muito curto.");
  });
});
