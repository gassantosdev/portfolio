import { describe, expect, it } from "vitest";
import { sanitizeCommentBody } from "@/lib/comments/sanitize";

describe("limpeza do comentário", () => {
  it("remove as tags HTML e mantém o texto", () => {
    expect(sanitizeCommentBody('<p>Olá <a href="https://exemplo.test">mundo</a></p>')).toBe(
      "Olá mundo",
    );
  });

  it("remove o conteúdo de scripts e estilos", () => {
    expect(sanitizeCommentBody("antes<script>alert(1)</script><style>p{}</style> depois")).toBe(
      "antes depois",
    );
  });

  it("padroniza as quebras de linha e apara as pontas", () => {
    expect(sanitizeCommentBody("  um\r\ndois\rtrês  ")).toBe("um\ndois\ntrês");
  });
});
