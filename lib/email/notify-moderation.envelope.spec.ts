import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Comment } from "@/lib/comments/types";
import { notifyModeration } from "@/lib/email/notify-moderation";

// Aqui o Resend é o real: o que se confere é o pedido que sai para a API.
const fetch = vi.fn<typeof globalThis.fetch>();

const comment = {
  id: "comentario-1",
  post_slug: "um-post",
  post_title: "Um post",
  author_name: "Pessoa Fictícia",
  body: "Comentário fictício",
} as Comment;

describe("envio do e-mail de moderação", () => {
  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "chave-ficticia");
    vi.stubEnv("MODERATION_EMAIL", "moderacao@exemplo.test");
    vi.stubEnv("EMAIL_FROM", "site@exemplo.test");
    vi.stubEnv("MODERATION_ACTION_SECRET", "segredo-ficticio-de-teste");
    fetch.mockReset().mockImplementation(async () => Response.json({ id: "email-1" }));
    vi.stubGlobal("fetch", fetch);
  });

  afterEach(() => vi.unstubAllGlobals());

  it("sai com os mesmos destinatário, remetente e assunto", async () => {
    expect(await notifyModeration(comment)).toEqual({ sent: true });

    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, request] = fetch.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(request?.method).toBe("POST");
    expect(JSON.parse(String(request?.body))).toMatchObject({
      from: "site@exemplo.test",
      to: "moderacao@exemplo.test",
      subject: "Novo comentário pendente — Um post",
      html: expect.stringContaining("/api/moderate/approve?token="),
    });
  });

  it("fica desligado sem a chave, sem erro lançado", async () => {
    vi.stubEnv("RESEND_API_KEY", "");

    expect(await notifyModeration(comment)).toEqual({
      sent: false,
      error: "RESEND_API_KEY não configurada.",
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
