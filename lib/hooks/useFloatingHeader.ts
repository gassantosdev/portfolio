"use client";

import { useEffect, useRef, useState } from "react";

/** `static` é o estado do servidor: sem JavaScript, o cabeçalho não flutua. */
export type HeaderState = "static" | "top" | "floating" | "hidden";

const MIN_SCROLL = 4;

/** O menu aberto e o foco do teclado prendem o cabeçalho na tela. */
const isInUse = (header: HTMLElement) =>
  header.querySelector('[aria-expanded="true"], :focus-visible') !== null;

export function useFloatingHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const [state, setState] = useState<HeaderState>("static");

  useEffect(() => {
    // Posição negativa é o esticar do iOS, no topo ou no fim da página.
    const readPosition = () => {
      const end = document.documentElement.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(window.scrollY, end));
    };
    let turningPoint = readPosition();
    let isHidden = false;

    const update = () => {
      const header = headerRef.current;
      if (!header) return;
      const position = readPosition();
      const distance = position - turningPoint;

      if (position <= header.offsetHeight || isInUse(header)) isHidden = false;
      else if (distance >= MIN_SCROLL) isHidden = true;
      else if (distance <= -MIN_SCROLL) isHidden = false;

      // O ponto de virada acompanha o extremo, para somar passos pequenos.
      const isSameWay = isHidden ? distance > 0 : distance < 0;
      if (isSameWay || Math.abs(distance) >= MIN_SCROLL) turningPoint = position;

      if (position === 0) setState("top");
      else setState(isHidden ? "hidden" : "floating");
    };

    const reveal = () => {
      isHidden = false;
      setState(readPosition() === 0 ? "top" : "floating");
    };

    const header = headerRef.current;
    update();
    window.addEventListener("scroll", update, { passive: true });
    header?.addEventListener("focusin", reveal);
    return () => {
      window.removeEventListener("scroll", update);
      header?.removeEventListener("focusin", reveal);
    };
  }, []);

  return { headerRef, state };
}
