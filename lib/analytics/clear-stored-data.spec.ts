// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://www.exemplo.test/"}
import { beforeEach, describe, expect, it, vi } from "vitest";

const init = vi.hoisted(() => vi.fn());

vi.mock("posthog-js", () => ({ default: { init, capture: vi.fn() } }));

const own = "ph_chave-ficticia_posthog";
const other = "ph_outra-chave_posthog";

async function visit(key = "chave-ficticia") {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", key);
  const { warmPostHogClient } = await import("@/lib/analytics/posthog-client");
  warmPostHogClient();
}

function seed() {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    storage.setItem(own, "1");
    storage.setItem("ph_chave-ficticia_window_id", "1");
    storage.setItem(other, "1");
    storage.setItem("theme", "dark");
  }
  document.cookie = `${own}=1; path=/`;
  document.cookie = "ph_chave-ficticia_dominio=1; path=/; domain=.exemplo.test";
  document.cookie = "theme=dark; path=/";
}

describe("o que o PostHog já deixou no navegador", () => {
  beforeEach(() => {
    init.mockReset();
    vi.restoreAllMocks();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it("some na visita seguinte, e o resto continua", async () => {
    seed();
    expect(document.cookie).toContain("ph_chave-ficticia_dominio");

    await visit();
    await vi.waitFor(() => expect(init).toHaveBeenCalled());

    for (const storage of [window.localStorage, window.sessionStorage]) {
      expect(Object.keys(storage).sort()).toEqual([other, "theme"]);
    }
    expect(document.cookie).toBe("theme=dark");
  });

  it("fica como está sem a chave", async () => {
    seed();

    await visit("");

    expect(window.localStorage.getItem(own)).toBe("1");
    expect(init).not.toHaveBeenCalled();
  });

  it("não impede a página com o armazenamento bloqueado", async () => {
    const blocked = () => {
      throw new DOMException("bloqueado", "SecurityError");
    };
    vi.spyOn(window, "localStorage", "get").mockImplementation(blocked);
    vi.spyOn(window, "sessionStorage", "get").mockImplementation(blocked);
    vi.spyOn(document, "cookie", "get").mockImplementation(blocked);

    await visit();

    await vi.waitFor(() => expect(init).toHaveBeenCalled());
  });
});
