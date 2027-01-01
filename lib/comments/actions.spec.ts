import { beforeEach, describe, expect, it, vi } from "vitest";
import { submitComment } from "@/lib/comments/actions";

const send = vi.hoisted(() => vi.fn());
const insert = vi.hoisted(() => vi.fn());
const saveNotification = vi.hoisted(() => vi.fn());
const clearIpHashes = vi.hoisted(() => vi.fn());
const sanityFetch = vi.hoisted(() => vi.fn());
const count = vi.hoisted(() => ({ value: 0, error: null as Error | null }));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.10" }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/db/client", () => ({ isDatabaseConfigured: true }));
vi.mock("@/lib/sanity/client", () => ({ getSanityClient: () => ({ fetch: sanityFetch }) }));
vi.mock("@/lib/comments/repository", () => ({
  countCommentsSince: async () => {
    if (count.error) throw count.error;
    return count.value;
  },
  insertPendingComment: insert,
  saveNotificationResult: saveNotification,
  clearIpHashesBefore: clearIpHashes,
}));

const success = { ok: true, message: "Recebido! Seu comentário será exibido após curadoria." };
const failure = { ok: false, message: "Não foi possível enviar o comentário." };

// Endereço e título forjados: nada disso pode chegar ao banco nem ao e-mail.
function submit(fields: Record<string, string> = {}) {
  const formData = new FormData();
  const values = {
    postId: "post-1",
    postSlug: "endereco-forjado",
    postTitle: "Título forjado",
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
    insert.mockReset().mockImplementation(async (values: object) => ({ id: "comentario-1", ...values }));
    saveNotification.mockReset();
    clearIpHashes.mockReset();
    sanityFetch.mockReset().mockResolvedValue([{ _id: "post-1", slug: "um-post", title: "Um post" }]);
    count.value = 0;
    count.error = null;
  });

  it("recusa quando a consulta do limite falha, sem gravar nem enviar e-mail", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    count.error = new Error("falha com Comentário fictício de Pessoa Fictícia");

    expect(await submit()).toEqual({
      ok: false,
      message: "Não foi possível enviar o comentário. Tente de novo em alguns instantes.",
    });

    expect(sanityFetch).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(log.mock.calls).toEqual([["rate-limit check failed (no database code)"]]);
    log.mockRestore();
  });

  it("grava como pendente e avisa por e-mail", async () => {
    expect(await submit()).toEqual(success);

    expect(insert).toHaveBeenCalledWith({
      post_id: "post-1",
      post_slug: "um-post",
      post_title: "Um post",
      author_name: "Pessoa Fictícia",
      body: "Comentário fictício",
      ip_hash: expect.stringMatching(/^[0-9a-f]{64}$/),
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(saveNotification).toHaveBeenCalledWith("comentario-1", null);
  });

  it("envia o endereço e o título do Sanity, não os do formulário", async () => {
    await submit();

    expect(sanityFetch).toHaveBeenCalledWith(expect.any(String), { ids: ["post-1"] });
    const email = send.mock.calls[0][0] as { subject: string; html: string };
    expect(email.subject).toBe("Novo comentário pendente — Um post");
    expect(email.html).toContain('/blog/um-post">Um post</a>');
    expect(email.html).not.toMatch(/forjado/);
  });

  it("recusa post inexistente, sem gravar nem enviar e-mail", async () => {
    sanityFetch.mockResolvedValue([]);

    expect(await submit({ postId: "post-inexistente" })).toEqual(failure);

    expect(insert).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("recusa com o Sanity fora do ar, sem dado do comentário no log", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    sanityFetch.mockRejectedValue(new Error("falha com Comentário fictício de Pessoa Fictícia"));

    expect(await submit()).toEqual(failure);

    expect(insert).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(log.mock.calls).toEqual([["post paths read failed"]]);
    log.mockRestore();
  });

  it("não perde o comentário quando o e-mail falha", async () => {
    send.mockResolvedValue({ data: null, error: { message: "Falha fictícia" } });

    expect(await submit()).toEqual(success);

    expect(insert).toHaveBeenCalledTimes(1);
    expect(saveNotification).toHaveBeenCalledWith("comentario-1", "Falha fictícia");
  });

  it("avisa quando não consegue gravar, sem enviar e-mail nem registrar o comentário", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    insert.mockRejectedValue(new Error("falha com Comentário fictício de Pessoa Fictícia"));

    expect(await submit()).toEqual(failure);

    expect(send).not.toHaveBeenCalled();
    expect(log.mock.calls).toEqual([["comment insert failed (no database code)"]]);
    log.mockRestore();
  });

  it("não perde o comentário quando o resultado do aviso não é gravado", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    saveNotification.mockRejectedValue(new Error("falha fictícia"));

    expect(await submit()).toEqual(success);
    log.mockRestore();
  });

  it("finge sucesso no campo armadilha, sem consultar o Sanity nem gravar", async () => {
    expect(await submit({ website: "https://robo.test" })).toEqual(success);

    expect(sanityFetch).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("grava e envia o texto como foi escrito", async () => {
    const body = "2 < 3 && List<String>";

    expect(await submit({ body })).toEqual(success);

    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ body }));
    const { html } = send.mock.calls[0][0] as { html: string };
    expect(html).toContain(">2 &lt; 3 &amp;&amp; List&lt;String&gt;</blockquote>");
  });

  it.each([
    ["na validação", "a"],
    ["depois de aparado", "  ab \r\n "],
  ])("aponta o campo do comentário curto %s", async (_, body) => {
    expect(await submit({ body })).toEqual({
      ok: false,
      message: "Comentário muito curto.",
      field: "body",
    });
    expect(insert).not.toHaveBeenCalled();
  });

  it("não grava nem consulta o Sanity quando o limite por hora foi atingido", async () => {
    count.value = 3;

    expect(await submit()).toEqual({
      ok: false,
      message: "Limite de comentários atingido. Tente novamente mais tarde.",
    });
    expect(sanityFetch).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
    expect(clearIpHashes).not.toHaveBeenCalled();
  });

  it("apaga o hash do IP com mais de 30 dias ao gravar", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2030-03-31T12:00:00Z") });

    await submit();
    vi.useRealTimers();

    expect(clearIpHashes.mock.calls).toEqual([["2030-03-01T12:00:00.000Z"]]);
  });

  it("mantém o sucesso do envio quando a limpeza falha, sem dado no log", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    clearIpHashes.mockRejectedValue(new Error("falha com Comentário fictício de Pessoa Fictícia"));

    expect(await submit()).toEqual(success);

    expect(send).toHaveBeenCalledTimes(1);
    expect(log.mock.calls).toEqual([["ip hash cleanup failed (no database code)"]]);
    log.mockRestore();
  });
});
