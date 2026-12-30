import { beforeEach, describe, expect, it, vi } from "vitest";
import { submitComment } from "@/lib/comments/actions";

const send = vi.hoisted(() => vi.fn());
const insert = vi.hoisted(() => vi.fn());
const update = vi.hoisted(() => vi.fn());
const count = vi.hoisted(() => ({ value: 0 }));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.10" }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/supabase/env", () => ({ isSupabaseConfigured: true }));
vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdmin: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ gte: async () => ({ count: count.value, error: null }) }) }),
      insert: (values: object) => {
        insert(values);
        const data = { id: "comentario-1", ...values };
        return { select: () => ({ single: async () => ({ data, error: null }) }) };
      },
      update: (values: object) => ({ eq: async () => update(values) }),
    }),
  }),
}));

const success = { ok: true, message: "Recebido! Seu comentário será exibido após curadoria." };

function submit(fields: Record<string, string> = {}) {
  const formData = new FormData();
  const values = {
    postId: "post-1",
    postSlug: "um-post",
    postTitle: "Um post",
    authorName: "Pessoa Fictícia",
    body: "Comentário fictício",
    ...fields,
  };
  for (const [name, value] of Object.entries(values)) formData.set(name, value);
  return submitComment({ ok: false, message: "" }, formData);
}

describe("envio de comentário", () => {
  beforeEach(() => {
    vi.stubEnv("IP_HASH_SALT", "sal-ficticio");
    vi.stubEnv("RESEND_API_KEY", "chave-ficticia");
    vi.stubEnv("MODERATION_EMAIL", "moderacao@exemplo.test");
    vi.stubEnv("EMAIL_FROM", "site@exemplo.test");
    vi.stubEnv("MODERATION_ACTION_SECRET", "segredo-ficticio-de-teste");
    send.mockReset().mockResolvedValue({ data: { id: "email-1" }, error: null });
    insert.mockReset();
    update.mockReset();
    count.value = 0;
  });

  it("grava como pendente e avisa por e-mail", async () => {
    expect(await submit()).toEqual(success);

    expect(insert).toHaveBeenCalledWith({
      post_id: "post-1",
      post_slug: "um-post",
      post_title: "Um post",
      author_name: "Pessoa Fictícia",
      body: "Comentário fictício",
      status: "pending",
      ip_hash: expect.stringMatching(/^[0-9a-f]{64}$/),
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith({
      notification_sent_at: expect.any(String),
      notification_error: null,
    });
  });

  it("não perde o comentário quando o e-mail falha", async () => {
    send.mockResolvedValue({ data: null, error: { message: "Falha fictícia" } });

    expect(await submit()).toEqual(success);

    expect(insert).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith({
      notification_sent_at: null,
      notification_error: "Falha fictícia",
    });
  });

  it("finge sucesso e não grava quando o campo armadilha é preenchido", async () => {
    expect(await submit({ website: "https://robo.test" })).toEqual(success);

    expect(insert).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it.each([
    ["na validação", "a"],
    ["depois de tirar o HTML", "<b></b>"],
  ])("aponta o campo do comentário curto %s", async (_, body) => {
    expect(await submit({ body })).toEqual({
      ok: false,
      message: "Comentário muito curto.",
      field: "body",
    });
    expect(insert).not.toHaveBeenCalled();
  });

  it("não grava quando o limite por hora foi atingido", async () => {
    count.value = 3;

    expect(await submit()).toEqual({
      ok: false,
      message: "Limite de comentários atingido. Tente novamente mais tarde.",
    });
    expect(insert).not.toHaveBeenCalled();
  });
});
