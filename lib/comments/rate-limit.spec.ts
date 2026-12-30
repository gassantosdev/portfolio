import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isRateLimited } from "@/lib/comments/rate-limit";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdmin: vi.fn() }));

type CountResult = { count: number | null; error: Error | null };

function mockCount(result: CountResult) {
  const query = {
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
    gte: vi.fn(async () => result),
  };
  const from = vi.fn(() => query);
  vi.mocked(getSupabaseAdmin).mockReturnValue({ from } as never);
  return { from, ...query };
}

describe("limite de comentários por hora", () => {
  beforeEach(() => {
    vi.stubEnv("COMMENT_HOURLY_LIMIT", "");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-01-01T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.mocked(getSupabaseAdmin).mockReset();
  });

  it("conta os comentários do IP na última hora", async () => {
    const query = mockCount({ count: 0, error: null });

    await isRateLimited("hash-ficticio");

    expect(query.from).toHaveBeenCalledWith("comments");
    expect(query.eq).toHaveBeenCalledWith("ip_hash", "hash-ficticio");
    expect(query.gte).toHaveBeenCalledWith("created_at", "2030-01-01T11:00:00.000Z");
  });

  it.each(["", "abc", "0", "-1"])("usa 3 por padrão quando a variável é %j", async (raw) => {
    vi.stubEnv("COMMENT_HOURLY_LIMIT", raw);

    mockCount({ count: 2, error: null });
    expect(await isRateLimited("hash-ficticio")).toBe(false);

    mockCount({ count: 3, error: null });
    expect(await isRateLimited("hash-ficticio")).toBe(true);
  });

  it("bloqueia ao atingir o limite configurado", async () => {
    vi.stubEnv("COMMENT_HOURLY_LIMIT", "5");

    mockCount({ count: 4, error: null });
    expect(await isRateLimited("hash-ficticio")).toBe(false);

    mockCount({ count: 5, error: null });
    expect(await isRateLimited("hash-ficticio")).toBe(true);
  });

  it("não bloqueia sem hash de IP nem consulta o banco", async () => {
    expect(await isRateLimited(null)).toBe(false);
    expect(getSupabaseAdmin).not.toHaveBeenCalled();
  });

  it("não bloqueia sem banco configurado", async () => {
    vi.mocked(getSupabaseAdmin).mockReturnValue(null);

    expect(await isRateLimited("hash-ficticio")).toBe(false);
  });

  it("não bloqueia quando a consulta falha", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mockCount({ count: null, error: new Error("falha fictícia") });

    expect(await isRateLimited("hash-ficticio")).toBe(false);
  });
});
