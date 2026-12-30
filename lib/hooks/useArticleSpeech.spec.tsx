import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { captureArticleSpeechControl } from "@/lib/analytics/track";
import { useArticleSpeech } from "@/lib/hooks/useArticleSpeech";
import { stubSpeech } from "@/lib/hooks/speech-stub";

vi.mock("@/lib/analytics/track", () => ({ captureArticleSpeechControl: vi.fn() }));

const post = { postSlug: "um-post", postTitle: "Um post" };
const events = () => vi.mocked(captureArticleSpeechControl).mock.calls.map(([action]) => action);

function renderSpeech(text = "Texto fictício") {
  return renderHook(() => useArticleSpeech({ text, ...post }));
}

describe("estado da leitura do artigo", () => {
  beforeEach(() => {
    vi.mocked(captureArticleSpeechControl).mockClear();
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("toca, pausa, continua e para, com o evento de cada um", () => {
    const speech = stubSpeech();
    const { result } = renderSpeech();
    expect(result.current.state).toBe("idle");

    act(() => result.current.play());
    act(() => speech.utterance().onstart?.());
    expect(result.current.state).toBe("playing");
    expect(result.current.status).toBe("Lendo artigo.");
    expect(speech.utterance().lang).toBe("pt-BR");

    act(() => result.current.pause());
    expect(speech.pause).toHaveBeenCalledOnce();
    expect(result.current.state).toBe("paused");
    expect(result.current.status).toBe("Leitura pausada.");

    act(() => result.current.resume());
    expect(speech.resume).toHaveBeenCalledOnce();
    expect(result.current.state).toBe("playing");
    expect(result.current.status).toBe("Leitura retomada.");

    // `play` também cancela: só conta o que vier de `stop`.
    speech.cancel.mockClear();
    act(() => result.current.stop());
    expect(speech.cancel).toHaveBeenCalledOnce();
    expect(result.current.state).toBe("idle");
    expect(result.current.status).toBe("Leitura interrompida.");
    expect(captureArticleSpeechControl).toHaveBeenLastCalledWith("stop", post);
    expect(events()).toEqual(["play", "pause", "resume", "stop"]);
  });

  it("volta ao início no fim da leitura", () => {
    const speech = stubSpeech();
    const { result } = renderSpeech();

    act(() => result.current.play());
    act(() => speech.utterance().onstart?.());
    act(() => speech.utterance().onend?.());

    expect(result.current.state).toBe("idle");
    expect(result.current.status).toBe("Leitura concluída.");
    expect(events()).toEqual(["play", "completed"]);
  });

  it("volta ao início e avisa quando há erro", () => {
    const speech = stubSpeech();
    const { result } = renderSpeech();

    act(() => result.current.play());
    act(() => speech.utterance().onerror?.());

    expect(result.current.state).toBe("idle");
    expect(result.current.status).toBe("Não foi possível iniciar a leitura.");
    expect(events()).toEqual(["play", "error"]);
  });

  it("ignora o erro e o fim que o navegador dispara ao cancelar", () => {
    const speech = stubSpeech();
    const { result } = renderSpeech();

    act(() => result.current.play());
    act(() => speech.utterance().onstart?.());
    const cancelled = speech.utterance();
    act(() => result.current.stop());
    act(() => cancelled.onerror?.());
    act(() => cancelled.onend?.());

    expect(result.current.status).toBe("Leitura interrompida.");
    expect(events()).toEqual(["play", "stop"]);
  });

  it.each([
    ["sem voz em português", [{ name: "Fictícia", lang: "en-US", localService: true }]],
    ["sem nenhuma voz", []],
  ])("não é oferecida %s", (_, voices) => {
    stubSpeech(voices);

    expect(renderSpeech().result.current.available).toBe(false);
  });

  it("não é oferecida sem suporte do navegador nem sem texto", () => {
    expect(renderSpeech().result.current.available).toBe(false);

    stubSpeech();
    expect(renderSpeech("").result.current.available).toBe(false);
  });

  it("para ao sair da página pelo site", () => {
    const speech = stubSpeech();
    const { result, unmount } = renderSpeech();
    act(() => result.current.play());
    speech.cancel.mockClear();

    unmount();

    expect(speech.cancel).toHaveBeenCalled();
    expect(events()).toEqual(["play"]);
  });

  it("para quando o navegador descarrega a página", () => {
    const speech = stubSpeech();
    const { result } = renderSpeech();
    act(() => result.current.play());
    act(() => speech.utterance().onstart?.());
    speech.cancel.mockClear();

    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });

    expect(speech.cancel).toHaveBeenCalled();
    expect(result.current.state).toBe("idle");
  });
});
