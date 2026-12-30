import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BlogAdminPage, { metadata } from "@/app/blog/admin/page";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
  listCommentsByStatus: vi.fn(),
  sanity: { isConfigured: true },
}));

vi.mock("@/lib/auth", () => ({ auth: mocks.auth, signIn: mocks.signIn, signOut: mocks.signOut }));
vi.mock("@/lib/comments/moderate", () => ({ listCommentsByStatus: mocks.listCommentsByStatus }));
vi.mock("@/lib/supabase/env", () => ({ isSupabaseConfigured: true }));
vi.mock("@/sanity/env", () => ({
  get isSanityConfigured() {
    return mocks.sanity.isConfigured;
  },
}));

const session = { user: { id: "1" } };
const pending = (total: number) => Array.from({ length: total }, (_, index) => ({ id: `${index}` }));
const renderPage = async () => render(await BlogAdminPage());
const themeButton = () => screen.getByRole("button", { name: /Mudar para o tema/ });

describe("entrada do admin", () => {
  beforeEach(() => {
    document.documentElement.setAttribute("data-theme", "light");
    mocks.sanity.isConfigured = true;
    mocks.auth.mockReset().mockResolvedValue(session);
    mocks.signIn.mockReset();
    mocks.signOut.mockReset();
    mocks.listCommentsByStatus.mockReset().mockResolvedValue(pending(2));
  });

  afterEach(cleanup);

  it("sem sessão, mostra só o login com GitHub e a barra sem sair", async () => {
    mocks.auth.mockResolvedValue(null);

    await renderPage();

    expect(screen.getByRole("heading", { level: 1, name: "Área administrativa" })).toBeDefined();
    const bar = within(screen.getByRole("banner"));
    expect(bar.getByRole("link", { name: "Gleydson Santos" }).getAttribute("href")).toBe("/");
    expect(themeButton()).toBeDefined();
    expect(screen.queryByRole("button", { name: "Sair" })).toBeNull();
    expect(screen.queryByText(/pendente/)).toBeNull();
    expect(mocks.listCommentsByStatus).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Entrar com GitHub" }));

    await waitFor(() =>
      expect(mocks.signIn).toHaveBeenCalledWith("github", { redirectTo: "/blog/admin" }),
    );
  });

  it("com sessão, mostra os dois atalhos, a contagem de pendentes e sair", async () => {
    await renderPage();

    expect(screen.getByRole("link", { name: /Moderar comentários/ }).getAttribute("href")).toBe(
      "/blog/admin/comentarios",
    );
    expect(screen.getByRole("link", { name: /Gerir posts/ }).getAttribute("href")).toBe(
      "/blog/admin/studio",
    );
    expect(screen.getByText("2 pendentes")).toBeDefined();
    expect(mocks.listCommentsByStatus).toHaveBeenCalledWith("pending");

    fireEvent.click(within(screen.getByRole("banner")).getByRole("button", { name: "Sair" }));

    await waitFor(() => expect(mocks.signOut).toHaveBeenCalledWith({ redirectTo: "/" }));
  });

  it.each([
    [1, "1 pendente"],
    [0, null],
  ])("com %i pendente, a contagem é %j", async (total, text) => {
    mocks.listCommentsByStatus.mockResolvedValue(pending(total));

    await renderPage();

    expect(screen.queryByText(/\d+ pendente/)?.textContent ?? null).toBe(text);
  });

  it("sem Sanity, o atalho dos posts vira aviso", async () => {
    mocks.sanity.isConfigured = false;

    await renderPage();

    expect(screen.queryByRole("link", { name: /Gerir posts/ })).toBeNull();
    expect(screen.getByText("Sanity não configurado neste ambiente.")).toBeDefined();
  });

  it("fica fora dos buscadores", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
