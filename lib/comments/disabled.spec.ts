import { describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

describe("comentários sem o endereço do banco", () => {
  it("recusa o envio e lista vazio, sem lançar erro", async () => {
    vi.stubEnv("DATABASE_URL", "");
    const { submitComment } = await import("@/lib/comments/actions");
    const { getApprovedComments } = await import("@/lib/comments/moderate");

    const result = await submitComment({ ok: false, message: "" }, new FormData());

    expect(result).toEqual({ ok: false, message: "Comentários indisponíveis no momento." });
    expect(await getApprovedComments("post-1")).toEqual([]);
  });
});
