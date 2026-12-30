import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tryQuery } from "@/lib/db/try-query";

describe("consulta tolerante a falha", () => {
  const log = vi.spyOn(console, "error");

  beforeEach(() => void log.mockReset().mockImplementation(() => {}));
  afterEach(() => void log.mockReset());

  it("devolve o resultado, inclusive nulo", async () => {
    expect(await tryQuery("teste", async () => 1)).toBe(1);
    expect(await tryQuery("teste", async () => null)).toBeNull();
    expect(log).not.toHaveBeenCalled();
  });

  it.each([
    [Object.assign(new Error("valor secreto"), { code: "42703", detail: "Pessoa Fictícia" }), "code 42703"],
    [new Error("postgresql://usuario:senha@banco"), "no database code"],
    ["texto solto", "no database code"],
  ])("na falha %#, registra só o código", async (error, code) => {
    expect(await tryQuery("teste", () => Promise.reject(error))).toBeUndefined();

    expect(log.mock.calls).toEqual([[`teste failed (${code})`]]);
  });

  it("trata também o erro lançado antes da consulta", async () => {
    const failing = () => {
      throw new Error("endereço inválido");
    };

    expect(await tryQuery("teste", failing)).toBeUndefined();
  });
});
