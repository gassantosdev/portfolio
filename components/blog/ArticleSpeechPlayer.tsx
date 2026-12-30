"use client";

import { useRef } from "react";
import { SpeechButton } from "@/components/blog/SpeechButton";
import { articleSpeechContent } from "@/lib/content";
import { useArticleSpeech } from "@/lib/hooks/useArticleSpeech";

type ArticleSpeechPlayerProps = {
  text: string;
  postSlug: string;
  postTitle: string;
};

export function ArticleSpeechPlayer({ text, postSlug, postTitle }: ArticleSpeechPlayerProps) {
  const speech = useArticleSpeech({ text, postSlug, postTitle });
  const mainButtonRef = useRef<HTMLButtonElement>(null);
  const isReading = speech.state !== "idle";

  if (!speech.available && !isReading) return null;

  // Um só botão muda de nome, para o foco do teclado não se perder na troca.
  const main = {
    idle: { icon: "play", label: articleSpeechContent.play, onClick: speech.play },
    playing: { icon: "pause", label: articleSpeechContent.pause, onClick: speech.pause },
    paused: { icon: "play", label: articleSpeechContent.resume, onClick: speech.resume },
  } as const;
  const { icon, label, onClick } = main[speech.state];

  const stopAndKeepFocus = () => {
    speech.stop();
    // "Parar" some da tela: o foco volta ao botão principal.
    mainButtonRef.current?.focus();
  };

  return (
    <div
      className="flex flex-wrap items-center gap-3"
      role="group"
      aria-label={articleSpeechContent.groupLabel}
    >
      <SpeechButton ref={mainButtonRef} icon={icon} onClick={onClick}>
        {label}
      </SpeechButton>

      {isReading && (
        <SpeechButton icon="stop" onClick={stopAndKeepFocus}>
          {articleSpeechContent.stop}
        </SpeechButton>
      )}

      <p className="sr-only" role="status">
        {speech.status}
      </p>
    </div>
  );
}
