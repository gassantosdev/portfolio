"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { captureButtonClick } from "@/lib/analytics/track";
import { headerContent } from "@/lib/content";

/** O mesmo ponto do `lg:` do Tailwind: dali em diante o menu fica aberto. */
const WIDE_SCREEN = "(min-width: 64rem)";

export function useMobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setIsOpen(false), []);

  const toggle = () => {
    captureButtonClick({
      buttonId: "nav_mobile_menu",
      buttonLabel: isOpen ? headerContent.closeMenu : headerContent.openMenu,
      location: "navigation",
    });
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    if (!isOpen) return;

    const wideScreen = window.matchMedia(WIDE_SCREEN);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      buttonRef.current?.focus();
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) close();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    wideScreen.addEventListener("change", close);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
      wideScreen.removeEventListener("change", close);
    };
  }, [isOpen, close]);

  return { isOpen, toggle, close, navRef, buttonRef };
}
