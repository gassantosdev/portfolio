import { useRef, useState } from "react";

/** Posição de uma faixa horizontal com encaixe, com um item por parada. */
export function useCarousel(total: number) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const last = total - 1;

  /** Distância entre o começo de um cartão e o do seguinte. */
  function getStep(track: HTMLUListElement) {
    const [first, second] = track.children as HTMLCollectionOf<HTMLElement>;
    return second ? second.offsetLeft - first.offsetLeft : 1;
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;

    // O último cartão não chega à borda esquerda: o fim da rolagem é a posição dele.
    const isAtEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    setIndex(isAtEnd ? last : Math.min(last, Math.round(track.scrollLeft / getStep(track))));
  }

  function move(delta: -1 | 1) {
    const track = trackRef.current;
    const target = Math.max(0, Math.min(last, index + delta));
    if (!track || target === index) return;

    const isMotionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: target * getStep(track), behavior: isMotionReduced ? "auto" : "smooth" });
  }

  return { trackRef, index, handleScroll, move };
}
