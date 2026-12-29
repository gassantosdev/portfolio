import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommentForm } from "@/components/blog/CommentForm";

const submitComment = vi.hoisted(() => vi.fn());

vi.mock("@/lib/comments/actions", () => ({ submitComment }));
vi.mock("@/lib/analytics/track", () => ({
  captureCommentFormAbandoned: vi.fn(),
  captureCommentFormStarted: vi.fn(),
  captureCommentFormSubmitted: vi.fn(),
}));

const meta = { postId: "post-1", postSlug: "um-post", postTitle: "Um post" };
const nameField = () => screen.getByLabelText<HTMLInputElement>("Nome (opcional)");
const bodyField = () => screen.getByLabelText<HTMLTextAreaElement>("Comentário");

function fillAndSend() {
  render(<CommentForm {...meta} />);
  fireEvent.change(bodyField(), { target: { value: "Comentário fictício" } });
  fireEvent.click(screen.getByRole("button", { name: "Enviar comentário" }));
}

describe("formulário de comentário", () => {
  afterEach(() => {
    cleanup();
    submitComment.mockReset();
  });

  it("conta os caracteres e corta no máximo", () => {
    render(<CommentForm {...meta} />);
    expect(screen.getByText("0/40")).toBeDefined();
    expect(screen.getByText("0/2000")).toBeDefined();

    fireEvent.change(nameField(), { target: { value: "a".repeat(50) } });
    fireEvent.change(bodyField(), { target: { value: "Olá" } });

    expect(nameField().value).toHaveLength(40);
    expect(screen.getByText("40/40")).toBeDefined();
    expect(screen.getByText("3/2000")).toBeDefined();
  });

  it("mostra o erro e mantém o texto", async () => {
    submitComment.mockResolvedValue({ ok: false, message: "Falha fictícia" });

    fillAndSend();

    expect((await screen.findByRole("alert")).textContent).toBe("Falha fictícia");
    const formData = submitComment.mock.calls[0][1] as FormData;
    expect(Object.fromEntries(formData)).toMatchObject({ ...meta, body: "Comentário fictício" });
  });

  it("mostra o sucesso e limpa os campos", async () => {
    submitComment.mockResolvedValue({ ok: true, message: "Recebido!" });
    render(<CommentForm {...meta} />);
    fireEvent.change(nameField(), { target: { value: "Pessoa Fictícia" } });
    fireEvent.change(bodyField(), { target: { value: "Comentário fictício" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar comentário" }));

    expect((await screen.findByRole("status")).textContent).toBe("Recebido!");
    await waitFor(() => expect(bodyField().value).toBe(""));
    expect(nameField().value).toBe("");
  });

  it("avisa quando os comentários estão indisponíveis", () => {
    render(<CommentForm {...meta} disabled />);

    expect(screen.getByText("Comentários indisponíveis no momento.")).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
