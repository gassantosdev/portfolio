import { createHmac } from "crypto";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const cache = vi.hoisted(() => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
const syncCommentsPostMeta = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => cache);
vi.mock("@/lib/comments/sync-post", () => ({ syncCommentsPostMeta }));

const secret = "segredo-ficticio-do-webhook";
const post = { _type: "post", _id: "post-1", title: "Um post", slug: { current: "um-post" } };

function webhook(payload: unknown, signingSecret = secret) {
  const body = JSON.stringify(payload);
  const timestamp = Date.now();
  const hash = createHmac("sha256", signingSecret).update(`${timestamp}.${body}`).digest("base64url");

  return new NextRequest("https://exemplo.test/api/revalidate", {
    method: "POST",
    headers: { "sanity-webhook-signature": `t=${timestamp},v1=${hash}` },
    body,
  });
}

// Pula a espera de consistência do Sanity, que vem depois de uma assinatura válida.
async function sendValid(payload: unknown) {
  vi.useFakeTimers();
  const response = POST(webhook(payload));
  await vi.waitFor(() => expect(vi.getTimerCount()).toBeGreaterThan(0));
  await vi.runAllTimersAsync();
  vi.useRealTimers();
  return response;
}

describe("/api/revalidate", () => {
  beforeEach(() => {
    vi.stubEnv("SANITY_REVALIDATE_SECRET", secret);
    cache.revalidatePath.mockReset();
    cache.revalidateTag.mockReset();
    syncCommentsPostMeta.mockReset();
  });

  it("responde 501 sem segredo configurado", async () => {
    vi.stubEnv("SANITY_REVALIDATE_SECRET", undefined);

    const response = await POST(webhook(post));

    expect(response.status).toBe(501);
    expect(await response.json()).toEqual({ message: "Revalidação não configurada" });
    expect(cache.revalidateTag).not.toHaveBeenCalled();
  });

  it("responde 401 com assinatura inválida", async () => {
    const response = await POST(webhook(post, "outro-segredo"));

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ message: "Assinatura inválida" });
    expect(cache.revalidateTag).not.toHaveBeenCalled();
    expect(syncCommentsPostMeta).not.toHaveBeenCalled();
  });

  it("revalida o post, o blog e o sitemap, e atualiza os comentários", async () => {
    const response = await sendValid(post);

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ revalidated: true });
    // Expira na hora: o conteúdo novo aparece já na próxima visita.
    expect(cache.revalidateTag.mock.calls).toEqual([
      ["posts", { expire: 0 }],
      ["post:um-post", { expire: 0 }],
    ]);
    expect(cache.revalidatePath.mock.calls).toEqual([
      ["/blog/um-post"],
      ["/blog"],
      ["/sitemap.xml"],
    ]);
    expect(syncCommentsPostMeta).toHaveBeenCalledWith("post-1", "um-post", "Um post");
  });

  it("não revalida nada quando o documento não é um post", async () => {
    const response = await sendValid({ _type: "outro" });

    expect(response.status).toBe(200);
    expect(cache.revalidateTag).not.toHaveBeenCalled();
    expect(cache.revalidatePath).not.toHaveBeenCalled();
  });
});
