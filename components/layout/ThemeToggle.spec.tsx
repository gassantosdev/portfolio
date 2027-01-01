import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

const toDark = "Mudar para o tema escuro";
const toLight = "Mudar para o tema claro";
const theme = () => document.documentElement.getAttribute("data-theme");

describe("botão de tema", () => {
  const storage = new Map<string, string>();

  beforeEach(() => {
    storage.clear();
    document.documentElement.setAttribute("data-theme", "light");
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, "startViewTransition");
  });

  it("alterna o tema, guarda a escolha e troca o nome", async () => {
    render(<ThemeToggle />);

    fireEvent.click(screen.getByRole("button", { name: toDark }));

    expect(await screen.findByRole("button", { name: toLight })).toBeDefined();
    expect(theme()).toBe("dark");
    expect(storage.get("theme")).toBe("dark");

    fireEvent.click(screen.getByRole("button", { name: toLight }));

    expect(await screen.findByRole("button", { name: toDark })).toBeDefined();
    expect(theme()).toBe("light");
    expect(storage.get("theme")).toBe("light");
  });

  it("nasce com o nome do tema que a página já tem", () => {
    document.documentElement.setAttribute("data-theme", "dark");

    render(<ThemeToggle />);

    expect(screen.getByRole("button", { name: toLight })).toBeDefined();
  });

  it("em trocas seguidas, vale a última mesmo antes de a transição aplicar a primeira", async () => {
    const updates: (() => void)[] = [];
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      value: (update: () => void) => {
        updates.push(update);
        return { ready: Promise.resolve() };
      },
    });
    render(<ThemeToggle />);
    const button = screen.getByRole("button", { name: toDark });

    for (const chosen of ["dark", "light", "dark"]) {
      fireEvent.click(button);
      expect(storage.get("theme")).toBe(chosen);
    }
    for (const update of updates) update();

    expect(await screen.findByRole("button", { name: toLight })).toBeDefined();
    expect(theme()).toBe("dark");
  });

  it("repõe o tema se o atributo sumiu do <html>", () => {
    storage.set("theme", "dark");
    document.documentElement.removeAttribute("data-theme");

    render(<ThemeToggle />);

    expect(theme()).toBe("dark");
  });

  it("alterna sem erro com o armazenamento bloqueado", async () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => {
        throw new Error("bloqueado");
      },
    });
    render(<ThemeToggle />);

    fireEvent.click(screen.getByRole("button", { name: toDark }));

    expect(await screen.findByRole("button", { name: toLight })).toBeDefined();
    expect(theme()).toBe("dark");
  });
});
