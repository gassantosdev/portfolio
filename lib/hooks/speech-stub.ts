import { vi } from "vitest";

/** Fala do navegador para os testes, que o jsdom não tem. */
export const brazilianVoice = { name: "Voz fictícia", lang: "pt-BR", localService: true };

class FakeUtterance {
  lang = "";
  voice: unknown = null;
  onstart?: () => void;
  onend?: () => void;
  onerror?: () => void;

  constructor(readonly text: string) {}
}

export function stubSpeech(voices: object[] = [brazilianVoice]) {
  const speech = Object.assign(new EventTarget(), {
    getVoices: () => [...voices],
    speak: vi.fn<(utterance: FakeUtterance) => void>(),
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    utterance: (): FakeUtterance => speech.speak.mock.lastCall![0],
  });
  vi.stubGlobal("speechSynthesis", speech);
  vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
  return speech;
}
