import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArticleSpeechPlayer } from "@/components/blog/ArticleSpeechPlayer";
import { brazilianVoice, stubSpeech } from "@/lib/hooks/speech-stub";

vi.mock("@/lib/analytics/track", () => ({ captureArticleSpeechControl: vi.fn() }));

const player = <ArticleSpeechPlayer text="Texto fictício" postSlug="um-post" postTitle="Um post" />;
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const buttonNames = () => screen.getAllByRole("button").map((element) => element.textContent);
const announced = () => screen.getByRole("status").textContent;

function startReading() {
  const speech = stubSpeech();
  render(player);
  fireEvent.click(button("Ouvir o artigo"));
  act(() => speech.utterance().onstart?.());
  return speech;
}

describe("leitura do artigo em voz alta", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("não vem do servidor: só o navegador sabe se há voz", () => {
    expect(renderToString(player)).toBe("");
  });

  it("não tem botão nem erro sem suporte do navegador", () => {
    const { container } = render(player);

    expect(container.innerHTML).toBe("");
  });

  it("não tem botão nem erro sem voz em português", () => {
    stubSpeech([{ name: "Fictícia", lang: "en-US", localService: true }]);

    const { container } = render(player);

    expect(container.innerHTML).toBe("");
  });

  it("aparece quando o navegador carrega a voz depois", () => {
    const voices: object[] = [];
    const speech = stubSpeech(voices);
    render(player);
    expect(screen.queryByRole("button")).toBeNull();

    voices.push(brazilianVoice);
    act(() => {
      speech.dispatchEvent(new Event("voiceschanged"));
    });

    expect(button("Ouvir o artigo").getAttribute("type")).toBe("button");
  });

  it("muda o nome dos botões com o estado, que é anunciado", () => {
    startReading();
    expect(buttonNames()).toEqual(["Pausar", "Parar"]);
    expect(announced()).toBe("Lendo artigo.");

    fireEvent.click(button("Pausar"));
    expect(buttonNames()).toEqual(["Continuar", "Parar"]);
    expect(announced()).toBe("Leitura pausada.");

    fireEvent.click(button("Continuar"));
    expect(buttonNames()).toEqual(["Pausar", "Parar"]);
    expect(announced()).toBe("Leitura retomada.");

    fireEvent.click(button("Parar"));
    expect(buttonNames()).toEqual(["Ouvir o artigo"]);
    expect(announced()).toBe("Leitura interrompida.");
  });

  it("mantém o foco do teclado ao trocar de estado e ao parar", () => {
    const speech = stubSpeech();
    render(player);
    const main = button("Ouvir o artigo");
    main.focus();

    fireEvent.click(main);
    act(() => speech.utterance().onstart?.());
    fireEvent.click(main);
    expect(document.activeElement).toBe(button("Continuar"));

    button("Parar").focus();
    fireEvent.click(button("Parar"));
    expect(document.activeElement).toBe(button("Ouvir o artigo"));
  });
});
