import { beforeEach, describe, expect, it, vi } from "vitest";
import { approveCommentAction, rejectCommentAction } from "@/lib/comments/admin-actions";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  approveComment: vi.fn(),
  rejectComment: vi.fn(),
  getSupabaseAdmin: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdmin: mocks.getSupabaseAdmin }));
vi.mock("@/lib/comments/moderate", () => ({
  approveComment: mocks.approveComment,
  rejectComment: mocks.rejectComment,
}));

const commentId = "00000000-0000-4000-8000-000000000001";

describe("ações de moderação do painel", () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => mock.mockReset());
  });

  it.each([null, { user: {} }])("recusa sem sessão (%j), sem tocar no banco", async (session) => {
    mocks.auth.mockResolvedValue(session);
    const denied = { ok: false, error: "Não autorizado." };

    expect(await approveCommentAction(commentId)).toEqual(denied);
    expect(await rejectCommentAction(commentId, "Motivo fictício")).toEqual(denied);
    expect(mocks.approveComment).not.toHaveBeenCalled();
    expect(mocks.rejectComment).not.toHaveBeenCalled();
    expect(mocks.getSupabaseAdmin).not.toHaveBeenCalled();
  });

  it("modera em nome de quem está na sessão", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "123" } });

    await approveCommentAction(commentId);
    await rejectCommentAction(commentId, " Motivo fictício ");

    expect(mocks.approveComment).toHaveBeenCalledWith(commentId, "123");
    expect(mocks.rejectComment).toHaveBeenCalledWith(commentId, "Motivo fictício", "123");
  });

  it("valida o motivo antes de rejeitar", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "123" } });

    expect(await rejectCommentAction(commentId, "a")).toEqual({
      ok: false,
      error: "Motivo muito curto.",
    });
    expect(mocks.rejectComment).not.toHaveBeenCalled();
  });
});
