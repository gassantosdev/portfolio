import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Comment } from "@/lib/comments/types";
import { siteConfig } from "@/lib/content";
import { notifyModeration } from "@/lib/email/notify-moderation";

const send = vi.hoisted(() => vi.fn());

// Botão principal, texto dele e o texto secundário (borda da citação).
const emailColors = { action: "#ff8a1f", onAction: "#0a1030", border: "#505a85" };

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

const comment = {
  id: "comentario-1",
  post_slug: "um-post",
  post_title: "Um post",
  author_name: "Pessoa Fictícia",
  body: "Comentário fictício",
} as Comment;

function sentLinks(): string[] {
  const { html } = send.mock.calls[0][0] as { html: string };
  return [...html.matchAll(/href="([^"?]+)/g)].map((match) => match[1]);
}

function expectedLinks(baseUrl: string) {
  return [
    `${baseUrl}/blog/um-post`,
    `${baseUrl}/api/moderate/approve`,
    `${baseUrl}/api/moderate/reject`,
    `${baseUrl}/blog/admin/comentarios`,
  ];
}

describe("links do e-mail de moderação", () => {
  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "chave-ficticia");
    vi.stubEnv("MODERATION_EMAIL", "moderacao@exemplo.test");
    vi.stubEnv("EMAIL_FROM", "site@exemplo.test");
    vi.stubEnv("MODERATION_ACTION_SECRET", "segredo-ficticio-de-teste");
    send.mockReset().mockResolvedValue({ data: { id: "email-1" }, error: null });
  });

  it.each([undefined, ""])("usa o endereço de siteConfig com a variável %j", async (value) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);

    expect(await notifyModeration(comment)).toEqual({ sent: true });
    expect(sentLinks()).toEqual(expectedLinks(siteConfig.url));
  });

  it("usa só cores do design, sem as do visual antigo", async () => {
    await notifyModeration(comment);

    const { html } = send.mock.calls[0][0] as { html: string };
    const colors = new Set(html.match(/#[0-9a-f]{3,8}\b/gi));
    expect([...colors].sort()).toEqual(Object.values(emailColors).sort());
  });

  it("usa o endereço da variável quando preenchida", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://exemplo.test");

    await notifyModeration(comment);

    expect(sentLinks()).toEqual(expectedLinks("https://exemplo.test"));
  });
});
