import { act, cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArticleSpeechPlayer } from "@/components/blog/ArticleSpeechPlayer";

vi.mock("@/lib/analytics/track", () => ({ captureArticleSpeechControl: vi.fn() }));

const player = <ArticleSpeechPlayer text="Texto fictício" postSlug="um-post" postTitle="Um post" />;
const playButton = () => screen.getByRole<HTMLButtonElement>("button", { name: "Ouvir artigo" });
const unavailable = "Leitura em voz alta não disponível neste navegador.";
const brazilianVoice = { name: "Voz fictícia", lang: "pt-BR", localService: true };

function stubSpeech(voices: object[]) {
  const speech = Object.assign(new EventTarget(), {
    getVoices: () => [...voices],
    cancel: vi.fn(),
  });
  vi.stubGlobal("speechSynthesis", speech);
  return speech;
}

describe("leitura do artigo em voz alta", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("vem habilitada do servidor", () => {
    const html = renderToString(player);

    expect(html).not.toContain('disabled=""');
    expect(html).not.toContain(unavailable);
  });

  it("fica desabilitada sem suporte do navegador", () => {
    render(player);

    expect(playButton().disabled).toBe(true);
    expect(screen.getByText(unavailable)).toBeDefined();
  });

  it("fica habilitada com voz em português do Brasil", () => {
    stubSpeech([brazilianVoice]);

    render(player);

    expect(playButton().disabled).toBe(false);
    expect(screen.queryByText(unavailable)).toBeNull();
  });

  it("acompanha as vozes que o navegador carrega depois", () => {
    const voices: object[] = [];
    const speech = stubSpeech(voices);
    render(player);
    expect(playButton().disabled).toBe(true);

    voices.push(brazilianVoice);
    act(() => {
      speech.dispatchEvent(new Event("voiceschanged"));
    });

    expect(playButton().disabled).toBe(false);
  });
});
