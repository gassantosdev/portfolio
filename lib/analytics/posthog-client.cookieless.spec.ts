// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://www.exemplo.test/"}
import { afterEach, describe, expect, it, vi } from "vitest";

/** Com a lib de verdade: prova que o modo escolhido não guarda nada no navegador. */
describe("PostHog sem cookies, com a lib real", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("envia o evento sem gravar cookie nem item de armazenamento", async () => {
    // Nada sai para a rede.
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}")));
    vi.stubGlobal("XMLHttpRequest", undefined);
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "chave-ficticia");
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", "https://ph.exemplo.test");
    const { default: posthog } = await import("posthog-js");
    const capture = vi.spyOn(posthog, "capture");
    const { captureSafe } = await import("@/lib/analytics/posthog-client");

    captureSafe("evento_um", { valor: 1 });
    await vi.waitFor(() => expect(capture).toHaveBeenCalled(), { timeout: 4000 });

    expect(capture.mock.results[0].value).toMatchObject({
      event: "evento_um",
      properties: { valor: 1 },
    });
    expect(document.cookie).toBe("");
    expect(Object.keys(window.localStorage)).toEqual([]);
    expect(Object.keys(window.sessionStorage)).toEqual([]);
  });
});
