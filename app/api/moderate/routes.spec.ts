import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createModerationToken } from "@/lib/moderation/tokens";
import { GET as approve } from "./approve/route";
import { GET as rejectPage, POST as reject } from "./reject/route";

const db = vi.hoisted(() => ({
  findComment: vi.fn(),
  markCommentApproved: vi.fn(),
  markCommentRejected: vi.fn(),
}));
const revalidatePath = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db/client", () => ({ isDatabaseConfigured: true }));
vi.mock("@/lib/comments/repository", () => db);
vi.mock("next/cache", () => ({ revalidatePath }));

const commentId = "comentario-1";
const baseUrl = "https://exemplo.test/api/moderate";
let row: { id: string; post_slug: string; status: string };

const expectUntouchedDatabase = () =>
  Object.values(db).forEach((query) => expect(query).not.toHaveBeenCalled());

function get(path: string, token?: string) {
  const query = token === undefined ? "" : `?token=${encodeURIComponent(token)}`;
  return new NextRequest(`${baseUrl}/${path}${query}`);
}

function post(token?: string, reason = "Motivo fictício") {
  const body = new FormData();
  if (token !== undefined) body.set("token", token);
  body.set("reason", reason);
  return new NextRequest(`${baseUrl}/reject`, { method: "POST", body });
}

describe("rotas de moderação", () => {
  beforeEach(() => {
    vi.stubEnv("MODERATION_ACTION_SECRET", "segredo-ficticio-de-teste");
    row = { id: commentId, post_slug: "um-post", status: "pending" };
    revalidatePath.mockReset();
    const save = (status: string) => async () => (row = { ...row, status });
    db.findComment.mockReset().mockImplementation(async () => row);
    db.markCommentApproved.mockReset().mockImplementation(save("approved"));
    db.markCommentRejected.mockReset().mockImplementation(save("rejected"));
  });

  it("aprova uma vez e, ao repetir, informa que já foi processado", async () => {
    const token = createModerationToken(commentId, "approve");

    const first = await approve(get("approve", token));
    const second = await approve(get("approve", token));

    expect(first.status).toBe(200);
    expect(first.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    expect(await first.text()).toContain("Comentário aprovado");
    expect(await second.text()).toContain("Este comentário já havia sido aprovado anteriormente.");
    expect(db.markCommentApproved).toHaveBeenCalledTimes(1);
    expect(db.markCommentApproved).toHaveBeenCalledWith(commentId, "email-link");
    expect(revalidatePath).toHaveBeenCalledWith("/blog/um-post");
  });

  it("mostra o formulário de rejeição sem alterar o comentário", async () => {
    const token = createModerationToken(commentId, "reject");

    const response = await rejectPage(get("reject", token));
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain('<form method="POST">');
    expect(html).toContain(`name="token" value="${token}"`);
    expectUntouchedDatabase();
  });

  it("rejeita uma vez e, ao repetir, informa que já foi processado", async () => {
    const token = createModerationToken(commentId, "reject");

    const first = await reject(post(token));
    const second = await reject(post(token));

    expect(first.status).toBe(200);
    expect(await first.text()).toContain("Comentário rejeitado");
    expect(await second.text()).toContain("Este comentário já havia sido rejeitado anteriormente.");
    expect(db.markCommentRejected).toHaveBeenCalledTimes(1);
    expect(db.markCommentRejected).toHaveBeenCalledWith(commentId, "Motivo fictício", "email-link");
  });

  it("recusa rejeição sem motivo", async () => {
    const response = await reject(post(createModerationToken(commentId, "reject"), " "));

    expect(response.status).toBe(400);
    expect(await response.text()).toContain("Motivo da rejeição é obrigatório.");
    expect(db.markCommentRejected).not.toHaveBeenCalled();
  });

  const expired = (action: "approve" | "reject") => {
    vi.useFakeTimers({ now: Date.now() - 8 * 24 * 60 * 60 * 1000 });
    const token = createModerationToken(commentId, action);
    vi.useRealTimers();
    return token;
  };

  it.each([
    ["sem token", () => undefined],
    ["com token inválido", () => "token.invalido"],
    ["com token vencido", () => expired("approve")],
    ["com token de rejeitar", () => createModerationToken(commentId, "reject")],
  ])("recusa aprovar %s, sem tocar no banco", async (_case, token) => {
    const response = await approve(get("approve", token()));

    expect(response.status).toBe(400);
    expectUntouchedDatabase();
  });

  it.each([
    ["sem token", () => undefined],
    ["com token inválido", () => "token.invalido"],
    ["com token vencido", () => expired("reject")],
    ["com token de aprovar", () => createModerationToken(commentId, "approve")],
  ])("recusa rejeitar %s, sem tocar no banco", async (_case, token) => {
    const page = await rejectPage(get("reject", token()));
    const submit = await reject(post(token()));

    expect(page.status).toBe(400);
    expect(submit.status).toBe(400);
    expectUntouchedDatabase();
  });
});
