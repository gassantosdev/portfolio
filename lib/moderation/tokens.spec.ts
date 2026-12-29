import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createModerationToken, verifyModerationToken } from "@/lib/moderation/tokens";

const SECRET = "segredo-ficticio-de-teste";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const NOW = new Date("2030-01-01T12:00:00Z");

function signRaw(encoded: string) {
  return `${encoded}.${createHmac("sha256", SECRET).update(encoded).digest("base64url")}`;
}

describe("token de moderação", () => {
  beforeEach(() => {
    vi.stubEnv("MODERATION_ACTION_SECRET", SECRET);
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each(["approve", "reject"] as const)("token de %s válido devolve o comentário", (action) => {
    const token = createModerationToken("comentario-1", action);

    expect(verifyModerationToken(token, action)).toEqual({ commentId: "comentario-1" });
  });

  it("recusa assinatura alterada", () => {
    const [encoded, signature] = createModerationToken("comentario-1", "approve").split(".");
    const tampered = `${signature.startsWith("A") ? "B" : "A"}${signature.slice(1)}`;

    expect(verifyModerationToken(`${encoded}.${tampered}`, "approve")).toBeNull();
  });

  it("recusa conteúdo trocado com a assinatura original", () => {
    const [, signature] = createModerationToken("comentario-1", "approve").split(".");
    const [otherEncoded] = createModerationToken("comentario-2", "approve").split(".");

    expect(verifyModerationToken(`${otherEncoded}.${signature}`, "approve")).toBeNull();
  });

  it("recusa token de aprovar usado para rejeitar", () => {
    const token = createModerationToken("comentario-1", "approve");

    expect(verifyModerationToken(token, "reject")).toBeNull();
  });

  it("recusa token de rejeitar usado para aprovar", () => {
    const token = createModerationToken("comentario-1", "reject");

    expect(verifyModerationToken(token, "approve")).toBeNull();
  });

  it("aceita até 7 dias e recusa depois disso", () => {
    const token = createModerationToken("comentario-1", "approve");

    vi.setSystemTime(NOW.getTime() + SEVEN_DAYS_MS);
    expect(verifyModerationToken(token, "approve")).toEqual({ commentId: "comentario-1" });

    vi.setSystemTime(NOW.getTime() + SEVEN_DAYS_MS + 1);
    expect(verifyModerationToken(token, "approve")).toBeNull();
  });

  it.each([
    ["vazio", ""],
    ["sem assinatura", "abc"],
    ["sem conteúdo", ".abc"],
    ["assinatura de outro tamanho", "abc.def"],
    ["assinado, mas sem JSON", signRaw(Buffer.from("não é json").toString("base64url"))],
  ])("recusa token malformado: %s", (_case, token) => {
    expect(verifyModerationToken(token, "approve")).toBeNull();
  });

  it("recusa token assinado com outro segredo", () => {
    const token = createModerationToken("comentario-1", "approve");
    vi.stubEnv("MODERATION_ACTION_SECRET", "outro-segredo-ficticio");

    expect(verifyModerationToken(token, "approve")).toBeNull();
  });

  it("sem segredo não cria nem aceita token", () => {
    const token = createModerationToken("comentario-1", "approve");
    vi.stubEnv("MODERATION_ACTION_SECRET", "");

    expect(() => createModerationToken("comentario-1", "approve")).toThrow();
    expect(verifyModerationToken(token, "approve")).toBeNull();
  });
});
