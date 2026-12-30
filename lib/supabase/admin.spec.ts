// @vitest-environment jsdom
import { createClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@supabase/supabase-js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@supabase/supabase-js")>();
  return { ...actual, createClient: vi.fn(actual.createClient) };
});

const url = "https://projeto-ficticio.supabase.test";

// As variáveis são lidas na importação, por isso o módulo é carregado em cada teste.
async function loadAdmin(supabaseUrl: string, key: string) {
  vi.resetModules();
  vi.stubEnv("SUPABASE_URL", supabaseUrl);
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", key);
  return import("@/lib/supabase/admin");
}

function fakeSession() {
  return {
    access_token: "acesso-ficticio",
    refresh_token: "renovacao-ficticia",
    token_type: "bearer",
    expires_in: 3600,
    user: { id: "usuario-ficticio" },
  };
}

describe("cliente do Supabase", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(createClient).mockClear();
  });

  afterEach(() => vi.unstubAllGlobals());

  it("não guarda a sessão nem renova o token sozinho", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(fakeSession())));
    const { getSupabaseAdmin } = await loadAdmin(url, "chave-ficticia");

    const client = getSupabaseAdmin();
    const { data } = await client!.auth.signInWithPassword({
      email: "pessoa@exemplo.test",
      password: "senha-ficticia",
    });

    expect(data.session?.access_token).toBe("acesso-ficticio");
    expect(localStorage.length).toBe(0);
    expect(createClient).toHaveBeenCalledWith(url, "chave-ficticia", {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  });

  it("cria um só cliente", async () => {
    const { getSupabaseAdmin } = await loadAdmin(url, "chave-ficticia");

    expect(getSupabaseAdmin()).toBe(getSupabaseAdmin());
    expect(createClient).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["", ""],
    [url, ""],
    ["", "chave-ficticia"],
  ])("fica desligado sem as chaves (%j, %j)", async (supabaseUrl, key) => {
    const { getSupabaseAdmin } = await loadAdmin(supabaseUrl, key);

    expect(getSupabaseAdmin()).toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });
});
