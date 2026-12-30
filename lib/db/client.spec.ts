import { neon } from "@neondatabase/serverless";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@neondatabase/serverless", () => ({ neon: vi.fn(() => vi.fn()) }));

const url = "postgresql://usuario:senha@banco.exemplo.test/comentarios";

// A variável é lida na importação, por isso o módulo é carregado em cada teste.
async function loadClient(databaseUrl: string) {
  vi.resetModules();
  vi.stubEnv("DATABASE_URL", databaseUrl);
  return import("@/lib/db/client");
}

describe("cliente do banco", () => {
  beforeEach(() => vi.mocked(neon).mockClear());

  it("cria um só cliente, com o endereço configurado", async () => {
    const { getDatabase, isDatabaseConfigured } = await loadClient(url);

    expect(isDatabaseConfigured).toBe(true);
    expect(getDatabase()).toBe(getDatabase());
    expect(neon).toHaveBeenCalledTimes(1);
    expect(neon).toHaveBeenCalledWith(url);
  });

  it("fica desligado sem o endereço", async () => {
    const { getDatabase, isDatabaseConfigured } = await loadClient("");

    expect(isDatabaseConfigured).toBe(false);
    expect(() => getDatabase()).toThrow("DATABASE_URL não configurada.");
    expect(neon).not.toHaveBeenCalled();
  });
});
