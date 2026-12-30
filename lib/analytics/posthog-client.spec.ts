// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const init = vi.hoisted(() => vi.fn());
const capture = vi.hoisted(() => vi.fn());

vi.mock("posthog-js", () => ({ default: { init, capture } }));

async function loadClient(key: string, host = "") {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", key);
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", host);
  return import("@/lib/analytics/posthog-client");
}

describe("cliente do PostHog", () => {
  beforeEach(() => {
    init.mockReset();
    capture.mockReset();
  });

  it.each([
    ["", "https://us.i.posthog.com"],
    ["https://ph.exemplo.test", "https://ph.exemplo.test"],
  ])("inicia uma vez, sem cookies nem capturas extras (host %j)", async (host, apiHost) => {
    const { captureSafe } = await loadClient("chave-ficticia", host);

    captureSafe("evento_um", { valor: 1 });
    captureSafe("evento_dois");

    await vi.waitFor(() => expect(capture).toHaveBeenCalledTimes(2));
    expect(capture).toHaveBeenCalledWith("evento_um", { valor: 1 });
    expect(init).toHaveBeenCalledTimes(1);
    expect(init.mock.calls[0]).toStrictEqual([
      "chave-ficticia",
      {
        api_host: apiHost,
        person_profiles: "identified_only",
        capture_pageview: false,
        capture_pageleave: true,
        autocapture: false,
        cookieless_mode: "always",
        disable_session_recording: true,
        capture_heatmaps: false,
        capture_dead_clicks: false,
        capture_exceptions: false,
        capture_performance: false,
        disable_surveys: true,
      },
    ]);
  });

  it.each(["", "   "])("fica desligado sem a chave (%j)", async (key) => {
    const { captureSafe, warmPostHogClient, isAnalyticsEnabled } = await loadClient(key);
    vi.useFakeTimers();

    warmPostHogClient();
    captureSafe("evento_um");
    await vi.runAllTimersAsync();
    vi.useRealTimers();

    expect(isAnalyticsEnabled()).toBe(false);
    expect(init).not.toHaveBeenCalled();
    expect(capture).not.toHaveBeenCalled();
  });
});
