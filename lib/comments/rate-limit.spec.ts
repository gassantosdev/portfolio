import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isRateLimited } from "@/lib/comments/rate-limit";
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

    await isRateLimited("hash-ficticio");

    expect(countCommentsSince).toHaveBeenCalledWith("hash-ficticio", "2030-01-01T11:00:00.000Z");
  });

  it.each(["", "abc", "0", "-1"])("usa 3 por padrão quando a variável é %j", async (raw) => {
    vi.stubEnv("COMMENT_HOURLY_LIMIT", raw);

    mockCount(2);
    expect(await isRateLimited("hash-ficticio")).toBe(false);

    mockCount(3);
    expect(await isRateLimited("hash-ficticio")).toBe(true);
  });

  it("bloqueia ao atingir o limite configurado", async () => {
    vi.stubEnv("COMMENT_HOURLY_LIMIT", "5");

    mockCount(4);
    expect(await isRateLimited("hash-ficticio")).toBe(false);

    mockCount(5);
    expect(await isRateLimited("hash-ficticio")).toBe(true);
  });

  it("não bloqueia sem hash de IP nem consulta o banco", async () => {
    expect(await isRateLimited(null)).toBe(false);
    expect(countCommentsSince).not.toHaveBeenCalled();
  });

  it("não bloqueia sem banco configurado", async () => {
    database.isConfigured = false;

    expect(await isRateLimited("hash-ficticio")).toBe(false);
    expect(countCommentsSince).not.toHaveBeenCalled();
  });

  it("não bloqueia quando a consulta falha", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(countCommentsSince).mockRejectedValue(new Error("falha fictícia"));

    expect(await isRateLimited("hash-ficticio")).toBe(false);
  });
});
