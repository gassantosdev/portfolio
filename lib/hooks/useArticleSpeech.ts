"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { captureArticleSpeechControl } from "@/lib/analytics/track";
import type { ArticleSpeechAction } from "@/lib/analytics/events";
import { pickBrazilianPortugueseVoice } from "@/lib/blog/speech-voice";
import { articleSpeechContent } from "@/lib/content";

export type PlaybackState = "idle" | "playing" | "paused";

type ArticleSpeechOptions = {
  text: string;
  postSlug: string;
  postTitle: string;
};

/** Nula no servidor, sem suporte, enquanto as vozes não chegam e sem voz em português. */
function useBrazilianPortugueseVoice() {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;

    const syncVoice = () => {
      setVoice(pickBrazilianPortugueseVoice(window.speechSynthesis.getVoices()));
    };

    syncVoice();
    window.speechSynthesis.addEventListener("voiceschanged", syncVoice);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", syncVoice);
  }, []);

  return voice;
}

export function useArticleSpeech({ text, postSlug, postTitle }: ArticleSpeechOptions) {
  const [state, setState] = useState<PlaybackState>("idle");
  const [status, setStatus] = useState("");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const voice = useBrazilianPortugueseVoice();

  const track = useCallback(
    (action: ArticleSpeechAction) => captureArticleSpeechControl(action, { postSlug, postTitle }),
    [postSlug, postTitle],
  );

  const change = useCallback((nextState: PlaybackState, message: string) => {
    setState(nextState);
    setStatus(message);
  }, []);

  const cancel = useCallback(() => {
    // Solta a fala antes: o navegador avisa erro ou fim de uma fala cancelada.
    utteranceRef.current = null;
    window.speechSynthesis?.cancel();
  }, []);

  const play = () => {
    if (!text || !voice) return;

    cancel();
    track("play");

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "pt-BR";
    utterance.voice = voice;

    const finish = (action: "completed" | "error", message: string) => {
      if (utteranceRef.current !== utterance) return;
      utteranceRef.current = null;
      change("idle", message);
      track(action);
    };

    utterance.onstart = () => change("playing", articleSpeechContent.playing);
    utterance.onend = () => finish("completed", articleSpeechContent.completed);
    utterance.onerror = () => finish("error", articleSpeechContent.failed);

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const pause = () => {
    if (state !== "playing") return;
    window.speechSynthesis.pause();
    change("paused", articleSpeechContent.paused);
    track("pause");
  };

  const resume = () => {
    if (state !== "paused") return;
    window.speechSynthesis.resume();
    change("playing", articleSpeechContent.resumed);
    track("resume");
  };

  const stop = () => {
    cancel();
    change("idle", articleSpeechContent.stopped);
    track("stop");
  };

  // Sair pelo site desmonta o componente; recarregar ou fechar dispara `pagehide`.
  useEffect(() => {
    const leave = () => {
      cancel();
      change("idle", "");
    };

    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      cancel();
    };
  }, [cancel, change]);

  const available = Boolean(text && voice);

  return { available, state, status, play, pause, resume, stop };
}
