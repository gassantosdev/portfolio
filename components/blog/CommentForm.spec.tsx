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
    // Só o identificador do post: endereço e título são resolvidos no servidor.
    expect(Object.fromEntries(formData)).toEqual({
      postId: "post-1",
      authorName: "",
      body: "Comentário fictício",
      website: "",
    });
  });

  it("mostra o sucesso e limpa os campos", async () => {
    submitComment.mockResolvedValue({ ok: true, message: "Recebido!" });
    render(<CommentForm {...meta} />);
    fireEvent.change(nameField(), { target: { value: "Pessoa Fictícia" } });
    fireEvent.change(bodyField(), { target: { value: "Comentário fictício" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar comentário" }));

    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Recebido!"));
    await waitFor(() => expect(bodyField().value).toBe(""));
    expect(nameField().value).toBe("");
  });

  it("limpa os campos também no segundo envio com sucesso", async () => {
    submitComment.mockImplementation(async () => ({ ok: true, message: "Recebido!" }));
    fillAndSend();
    await waitFor(() => expect(bodyField().value).toBe(""));

    fireEvent.change(bodyField(), { target: { value: "Outro comentário fictício" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar comentário" }));

    await waitFor(() => expect(submitComment).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(bodyField().value).toBe(""));
  });

  it("liga o erro do comentário ao campo e o anuncia", async () => {
    submitComment.mockResolvedValue({ ok: false, message: "Comentário muito curto.", field: "body" });

    fillAndSend();

    const alert = await screen.findByRole("alert");
    expect(bodyField().getAttribute("aria-invalid")).toBe("true");
    expect(bodyField().getAttribute("aria-describedby")?.split(" ")).toContain(alert.id);
    expect(nameField().getAttribute("aria-invalid")).toBeNull();
  });

  it("no limite por hora, mostra a mensagem e não perde o texto", async () => {
    const message = "Limite de comentários atingido. Tente novamente mais tarde.";
    submitComment.mockResolvedValue({ ok: false, message });
    render(<CommentForm {...meta} />);
    fireEvent.change(nameField(), { target: { value: "Pessoa Fictícia" } });
    fireEvent.change(bodyField(), { target: { value: "Comentário fictício" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar comentário" }));

    expect((await screen.findByRole("alert")).textContent).toBe(message);
    expect(nameField().value).toBe("Pessoa Fictícia");
    expect(bodyField().value).toBe("Comentário fictício");
    expect(bodyField().getAttribute("aria-invalid")).toBeNull();
  });

  it("descreve cada campo pelo seu contador e esconde o campo armadilha", () => {
    const { container } = render(<CommentForm {...meta} />);

    for (const [field, counter] of [
      [nameField(), "0/40"],
      [bodyField(), "0/2000"],
    ] as const) {
      const id = screen.getByText(counter).id;
      expect(id).not.toBe("");
      expect(field.getAttribute("aria-describedby")?.split(" ")).toContain(id);
    }

    const trap = container.querySelector<HTMLInputElement>('input[name="website"]');
    expect(trap?.tabIndex).toBe(-1);
    expect(trap?.getAttribute("aria-hidden")).toBe("true");
  });

  it("leva ao aviso de privacidade, abaixo do botão de enviar", () => {
    render(<CommentForm {...meta} />);

    const link = screen.getByRole("link", { name: "Aviso de privacidade" });
    expect(link.getAttribute("href")).toBe("/privacidade");
    const button = screen.getByRole("button", { name: "Enviar comentário" });
    expect(button.compareDocumentPosition(link)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("avisa quando os comentários estão indisponíveis", () => {
    render(<CommentForm {...meta} disabled />);

    expect(screen.getByText("Comentários indisponíveis no momento.")).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
