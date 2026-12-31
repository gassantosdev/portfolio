import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Comment } from "@/lib/comments/types";
import { notifyModeration } from "@/lib/email/notify-moderation";

// Extensão .tsx para rodar no projeto com DOM: o HTML do e-mail é lido como página.
const send = vi.hoisted(() => vi.fn());

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

const attack = `"'><a href="https://atacante.test">clique</a><img src=x>`;
const baseUrl = "https://exemplo.test";

async function emailDocument(overrides: Partial<Comment>) {
  await notifyModeration({
    id: "comentario-1",
    post_slug: "um-post",
    post_title: "Um post",
    author_name: "Pessoa Fictícia",
    body: "Comentário fictício",
    ...overrides,
  } as Comment);

  const { html } = send.mock.calls[0][0] as { html: string };
  return new DOMParser().parseFromString(html, "text/html");
}

function elementNames(page: Document) {
  return [...page.body.querySelectorAll("*")].map((element) => element.tagName);
}

describe("dados no HTML do e-mail de moderação", () => {
  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "chave-ficticia");
    vi.stubEnv("MODERATION_EMAIL", "moderacao@exemplo.test");
    vi.stubEnv("EMAIL_FROM", "site@exemplo.test");
    vi.stubEnv("MODERATION_ACTION_SECRET", "segredo-ficticio-de-teste");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", baseUrl);
    send.mockReset().mockResolvedValue({ data: { id: "email-1" }, error: null });
  });

  it.each(["post_slug", "post_title", "author_name", "body"] as const)(
    "%s com aspas e tags não cria link nem elemento",
    async (field) => {
      const clean = elementNames(await emailDocument({}));
      send.mockClear();

      const page = await emailDocument({ [field]: attack });

      expect(elementNames(page)).toEqual(clean);
      const links = [...page.querySelectorAll("a")].map((link) => link.getAttribute("href"));
      expect(links).toHaveLength(4);
      for (const href of links) expect(href?.startsWith(`${baseUrl}/`)).toBe(true);
    },
  );

  it("mostra o texto do comentário como foi escrito", async () => {
    const page = await emailDocument({ body: "2 < 3 && List<String>" });

    expect(page.querySelector("blockquote")?.textContent).toBe("2 < 3 && List<String>");
  });

  // O DOMParser tolera atributos colados; clientes de e-mail podem não tolerar.
  it("separa os atributos dos links por espaço", async () => {
    await emailDocument({});

    const { html } = send.mock.calls[0][0] as { html: string };
    expect(html).not.toContain('"style=');
  });

  it("codifica o endereço do post no link", async () => {
    const page = await emailDocument({ post_slug: `a b?c#d/"e` });

    expect(page.querySelector("a")?.getAttribute("href")).toBe(`${baseUrl}/blog/a%20b%3Fc%23d%2F%22e`);
  });
});
