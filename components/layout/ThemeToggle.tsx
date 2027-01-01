"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  applyPreferredTheme,
  chooseTheme,
  getCurrentTheme,
  subscribeToTheme,
  type Theme,
} from "@/lib/theme";

const getServerTheme = (): Theme => "light";

// Os dois ícones vão no HTML e o CSS mostra o certo, mesmo antes de o React carregar.
function ThemeIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path className="dark:hidden" d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" />
      <g className="hidden dark:inline">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </g>
    </svg>
  );
}

/** `className` troca o efeito: o site público dá resposta de botão, e o admin só muda a cor. */
export function ThemeToggle({ className = "transition-colors" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribeToTheme, getCurrentTheme, getServerTheme);
  const label = theme === "dark" ? "Mudar para o tema claro" : "Mudar para o tema escuro";

  // Em desenvolvimento, o React pode remontar o <html> e apagar o atributo.
  useLayoutEffect(() => {
    if (!document.documentElement.hasAttribute("data-theme")) applyPreferredTheme();
  }, []);

  return (
    <button
      type="button"
      onClick={(event) => chooseTheme(theme === "dark" ? "light" : "dark", event.currentTarget)}
      aria-label={label}
      title={label}
      className={`${className} flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-text-primary hover:text-accent`}
    >
      <ThemeIcon />
    </button>
  );
}
