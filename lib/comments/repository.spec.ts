import { beforeEach, describe, expect, it, vi } from "vitest";
import * as repository from "@/lib/comments/repository";

const sql = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db/client", () => ({ getDatabase: () => sql }));

const id = "00000000-0000-4000-8000-000000000001";
const hostile = "'; drop table comments; --";
const createdAt = new Date("2030-01-01T12:00:00Z");

/** O SQL sem os valores e os valores, como o driver os recebe. */
function lastQuery() {
  const [strings, ...values] = sql.mock.calls.at(-1)!;
  return { text: strings.join("?").replace(/\s+/g, " ").trim(), values };
}

describe("consultas dos comentários", () => {
  beforeEach(() => sql.mockReset().mockResolvedValue([]));

  it("grava como pendente, com os valores fora do SQL e a data em texto", async () => {
    sql.mockResolvedValue([{ id, body: hostile, created_at: createdAt, approved_at: null }]);

    const comment = await repository.insertPendingComment({
      post_id: "post-1",
      post_slug: "um-post",
      post_title: "Um post",
      author_name: null,
      body: hostile,
      ip_hash: "hash-ficticio",
    });

    expect(comment).toEqual({ id, body: hostile, created_at: "2030-01-01T12:00:00.000Z", approved_at: null });
    expect(lastQuery().text).toContain("'pending'");
    expect(lastQuery().text).not.toContain("drop table");
    expect(lastQuery().values).toEqual(["post-1", "um-post", "Um post", null, hostile, "hash-ficticio"]);
  });

  it("a lista pública não pede IP nem dados da moderação", async () => {
    sql.mockResolvedValue([{ id, author_name: null, body: "Olá", created_at: createdAt }]);

    expect(await repository.findApprovedComments("post-1")).toEqual([
      { id, author_name: null, body: "Olá", created_at: "2030-01-01T12:00:00.000Z" },
    ]);
    expect(lastQuery().text).toMatch(/^select id, author_name, body, created_at from comments/);
    expect(lastQuery().text).toContain("status = 'approved'");
    expect(lastQuery().values).toEqual(["post-1"]);
  });

  it.each([
    ["aprovar", () => repository.markCommentApproved(id, "1"), "status in ('pending', 'rejected')"],
    ["rejeitar", () => repository.markCommentRejected(id, "Motivo", "1"), "status in ('pending', 'approved')"],
  ])("%s só muda a situação esperada e devolve nulo se nada mudou", async (_name, run, condition) => {
    expect(await run()).toBeNull();
    expect(lastQuery().text).toContain(condition);
  });

  it("devolve nulo para comentário que não existe", async () => {
    expect(await repository.findComment(id)).toBeNull();
  });

  it("apaga só o hash do IP dos comentários anteriores à data", async () => {
    await repository.clearIpHashesBefore("2030-01-01T00:00:00.000Z");

    expect(lastQuery().text).toBe(
      "update comments set ip_hash = null where ip_hash is not null and created_at < ?",
    );
    expect(lastQuery().values).toEqual(["2030-01-01T00:00:00.000Z"]);
  });

  it("guarda a data do aviso enviado ou o erro, nunca os dois", async () => {
    await repository.saveNotificationResult(id, null);
    expect(lastQuery().values).toEqual([expect.any(String), null, id]);

    await repository.saveNotificationResult(id, "Falha fictícia");
    expect(lastQuery().values).toEqual([null, "Falha fictícia", id]);
  });
});
