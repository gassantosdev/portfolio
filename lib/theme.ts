import { revealWithInk } from "@/lib/theme-transition";

export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function readStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    return null;
  }
}

function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

export function getCurrentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

/** Aplica a escolha guardada ou, sem ela, o tema do sistema. */
export function applyPreferredTheme() {
  setTheme(readStoredTheme() ?? (window.matchMedia(DARK_QUERY).matches ? "dark" : "light"));
}

/** Escolha que ainda espera a transição para chegar ao <html>. */
let pendingTheme: Theme | null = null;

function applyPendingTheme() {
  if (pendingTheme) setTheme(pendingTheme);
  pendingTheme = null;
}

/** Inverte a última escolha, guarda na hora e aplica com a mancha saindo de `origin`. */
export function toggleTheme(origin: Element) {
  const theme = (pendingTheme ?? getCurrentTheme()) === "dark" ? "light" : "dark";
  pendingTheme = theme;

  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Armazenamento bloqueado: a escolha vale só até a página ser fechada.
  }

  revealWithInk(applyPendingTheme, origin);
}

export function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/**
 * Roda no <head>, antes da primeira pintura e do React. Repete a regra de
 * applyPreferredTheme porque não pode importar nada.
 */
export const themeScript = `(function () {
  var query = window.matchMedia("${DARK_QUERY}");
  function apply() {
    var stored = null;
    try { stored = window.localStorage.getItem("${STORAGE_KEY}"); } catch (error) {}
    var theme = stored === "light" || stored === "dark" ? stored : query.matches ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
  }
  apply();
  query.addEventListener("change", apply);
})();`;
