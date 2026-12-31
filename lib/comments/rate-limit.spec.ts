import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit } from "@/lib/comments/rate-limit";
import { countCommentsSince } from "@/lib/comments/repository";

const database = vi.hoisted(() => ({ isConfigured: true }));

vi.mock("@/lib/comments/repository", () => ({ countCommentsSince: vi.fn() }));
vi.mock("@/lib/db/client", () => ({
  get isDatabaseConfigured() {
    return database.isConfigured;
  },
}));

const mockCount = (total: number) => vi.mocked(countCommentsSince).mockResolvedValue(total);

describe("limite de comentários por hora", () => {
  beforeEach(() => {
    vi.stubEnv("COMMENT_HOURLY_LIMIT", "");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-01-01T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.mocked(countCommentsSince).mockReset();
    database.isConfigured = true;
  });

  it("conta os comentários do IP na última hora", async () => {
    mockCount(0);

    await checkRateLimit("hash-ficticio");

    expect(countCommentsSince).toHaveBeenCalledWith("hash-ficticio", "2030-01-01T11:00:00.000Z");
  });

  it.each(["", "abc", "0", "-1"])("usa 3 por padrão quando a variável é %j", async (raw) => {
    vi.stubEnv("COMMENT_HOURLY_LIMIT", raw);

    mockCount(2);
    expect(await checkRateLimit("hash-ficticio")).toBe("allowed");

    mockCount(3);
    expect(await checkRateLimit("hash-ficticio")).toBe("limited");
  });

  it("bloqueia ao atingir o limite configurado", async () => {
    vi.stubEnv("COMMENT_HOURLY_LIMIT", "5");

    mockCount(4);
    expect(await checkRateLimit("hash-ficticio")).toBe("allowed");

    mockCount(5);
    expect(await checkRateLimit("hash-ficticio")).toBe("limited");
  });

  it("não bloqueia sem hash de IP nem consulta o banco", async () => {
    expect(await checkRateLimit(null)).toBe("allowed");
    expect(countCommentsSince).not.toHaveBeenCalled();
  });

  it("não bloqueia sem banco configurado", async () => {
    database.isConfigured = false;

    expect(await checkRateLimit("hash-ficticio")).toBe("allowed");
    expect(countCommentsSince).not.toHaveBeenCalled();
  });

  it("não libera quando a consulta falha", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(countCommentsSince).mockRejectedValue(new Error("falha fictícia"));

    expect(await checkRateLimit("hash-ficticio")).toBe("unavailable");
  });
});
