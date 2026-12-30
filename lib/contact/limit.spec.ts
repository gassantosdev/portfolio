import { beforeEach, describe, expect, it, vi } from "vitest";
import { releaseContactSlot, reserveContactSlot } from "@/lib/contact/repository";

const sql = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db/client", () => ({ getDatabase: () => sql }));

/** O SQL de cada chamada, sem os valores. */
const queries = () =>
  sql.mock.calls.map(([strings]) => (strings as string[]).join("?").replace(/\s+/g, " ").trim());

describe("reserva do envio por IP", () => {
  beforeEach(() => sql.mockReset().mockResolvedValue([]));

  it("apaga as linhas vencidas e reserva em uma instrução só", async () => {
    sql.mockResolvedValue([{ ip_hash: "hash-ficticio" }]);

    expect(await reserveContactSlot("hash-ficticio")).toBe(true);

    expect(queries()).toEqual([
      "delete from contact_limits where expires_at <= now()",
      "insert into contact_limits (ip_hash, expires_at) values (?, now() + interval '1 hour') " +
        "on conflict (ip_hash) do update set expires_at = excluded.expires_at " +
        "where contact_limits.expires_at <= now() returning ip_hash",
    ]);
    expect(sql.mock.calls[1].slice(1)).toEqual(["hash-ficticio"]);
  });

  it("não reserva enquanto a anterior vale", async () => {
    expect(await reserveContactSlot("hash-ficticio")).toBe(false);
  });

  it("desfaz só a reserva daquele IP", async () => {
    await releaseContactSlot("hash-ficticio");

    expect(queries()).toEqual(["delete from contact_limits where ip_hash = ?"]);
    expect(sql.mock.calls[0].slice(1)).toEqual(["hash-ficticio"]);
  });
});
