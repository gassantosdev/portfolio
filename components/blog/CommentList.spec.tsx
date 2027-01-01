import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommentsSection } from "@/components/blog/CommentsSection";

vi.mock("@/lib/comments/actions", () => ({ submitComment: vi.fn() }));
vi.mock("@/lib/db/client", () => ({ isDatabaseConfigured: false }));

const meta = { postId: "post-1", postSlug: "um-post", postTitle: "Um post" };
const createdAt = "2026-12-29T12:00:00-03:00";
const comment = { id: "1", author_name: "Pessoa Fictícia", body: "Olá", created_at: createdAt };

describe("lista de comentários", () => {
  afterEach(cleanup);

  it("mostra a contagem, o nome, a data e o texto", () => {
    const { container } = render(<CommentsSection {...meta} comments={[comment]} />);

    expect(screen.getByRole("heading", { level: 2, name: "Comentários (1)" })).toBeDefined();
    expect(screen.getByText("Pessoa Fictícia")).toBeDefined();
    expect(screen.getByText("Olá")).toBeDefined();
    expect(container.querySelector("time")?.getAttribute("dateTime")).toBe(createdAt);
    expect(container.querySelector("time")?.textContent).toContain("29 de dezembro de 2026");
    expect(container.textContent).not.toContain("//");
  });

  it.each([null, "   "])("sem nome (%j), mostra Anônimo", (name) => {
    render(<CommentsSection {...meta} comments={[{ ...comment, author_name: name }]} />);

    expect(screen.getByText("Anônimo")).toBeDefined();
  });

  it("recolhe e expande o comentário", () => {
    render(<CommentsSection {...meta} comments={[comment]} />);
    const toggle = screen.getByRole("button", { name: /Recolher comentário/ });
    const panel = document.getElementById(toggle.getAttribute("aria-controls") ?? "");

    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(panel?.textContent).toBe("Olá");

    fireEvent.click(toggle);

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Olá")).toBeNull();
    expect(screen.getByRole("button", { name: /Expandir comentário/ })).toBe(toggle);
  });

  it("o botão de recolher responde ao mouse e ao clique como os demais", () => {
    render(<CommentsSection {...meta} comments={[comment]} />);

    const toggle = screen.getByRole("button", { name: /Recolher comentário/ });
    expect(toggle.classList).toContain("button-feedback");
  });

  it("mostra HTML como texto", () => {
    const body = '<img src="x" onerror="alert(1)"><b>negrito</b>';
    const { container } = render(<CommentsSection {...meta} comments={[{ ...comment, body }]} />);

    expect(screen.getByText(body)).toBeDefined();
    expect(container.querySelector("img, b")).toBeNull();
  });

  it.each(["2 < 3 && List<String>", "<script>alert(1)</script>", "&lt; &amp;"])(
    "mostra %s como foi escrito, sem criar elemento",
    (body) => {
      const { container } = render(<CommentsSection {...meta} comments={[{ ...comment, body }]} />);

      expect(screen.getByText(body)).toBeDefined();
      expect(container.querySelector("script, string")).toBeNull();
    },
  );

  it("sem comentários, mostra a mensagem", () => {
    render(<CommentsSection {...meta} comments={[]} />);

    expect(screen.getByText("Nenhum comentário ainda. Seja o primeiro.")).toBeDefined();
  });

  it("sem banco de dados, o formulário dá lugar ao aviso", () => {
    const { container } = render(<CommentsSection {...meta} comments={[]} />);

    expect(screen.getByText("Comentários indisponíveis no momento.")).toBeDefined();
    expect(container.querySelector("form")).toBeNull();
  });
});
