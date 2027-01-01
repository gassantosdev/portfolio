import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import GlobalError from "./global-error";

vi.mock("next/font/google", () => ({
  Sora: () => ({ variable: "fonte-titulo" }),
  Hanken_Grotesk: () => ({ variable: "fonte-texto" }),
}));

function preferSystemTheme(theme: "light" | "dark") {
  vi.stubGlobal("matchMedia", () => ({ matches: theme === "dark" }));
}

// A tela traz o próprio <html>, por isso é montada direto no documento.
function renderGlobalError(error: unknown = new Error("falha"), retry = vi.fn()) {
  render(<GlobalError error={error} retry={retry} />, {
    container: document as unknown as HTMLElement,
  });
  return retry;
}

const currentTheme = () => document.documentElement.getAttribute("data-theme");

describe("erro no layout principal", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("explica em português e oferece tentar de novo e os dois links", () => {
    preferSystemTheme("light");
    const retry = renderGlobalError();

    expect(document.documentElement.lang).toBe("pt-BR");
    expect(document.title).toBe("Algo deu errado");
    expect(screen.getByRole("main")).toBeDefined();
    expect(screen.getByRole("heading", { level: 1, name: "Algo deu errado" })).toBeDefined();
    expect(screen.getByText("Tente de novo em alguns instantes.")).toBeDefined();
    expect(
      screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Ir para o início", "/"],
      ["Ir para o blog", "/blog"],
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it.each(["light", "dark"] as const)("segue o tema do sistema: %s", (theme) => {
    preferSystemTheme(theme);
    renderGlobalError();

    expect(currentTheme()).toBe(theme);
  });

  it.each([
    ["light", "dark"],
    ["dark", "light"],
  ] as const)("o tema guardado %s vale mais que o do sistema", (stored, system) => {
    window.localStorage.setItem("theme", stored);
    preferSystemTheme(system);
    renderGlobalError();

    expect(currentTheme()).toBe(stored);
  });

  it("com o armazenamento bloqueado, segue o sistema sem novo erro", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError");
    });
    preferSystemTheme("dark");
    renderGlobalError();

    expect(currentTheme()).toBe("dark");
    expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
  });

  it("não mostra a mensagem técnica nem o código do erro", () => {
    preferSystemTheme("light");
    renderGlobalError(
      Object.assign(new Error("conexão recusada em db.interno"), { digest: "123456" }),
    );

    expect(document.documentElement.textContent).not.toContain("db.interno");
    expect(document.documentElement.textContent).not.toContain("123456");
  });
});
