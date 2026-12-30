import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AdminCommentsPage, { metadata } from "@/app/blog/admin/comentarios/page";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  listCommentsByStatus: vi.fn(),
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

vi.mock("@/lib/auth", () => ({ auth: mocks.auth, signOut: vi.fn() }));
vi.mock("@/lib/comments/moderate", () => ({ listCommentsByStatus: mocks.listCommentsByStatus }));
vi.mock("@/lib/comments/admin-actions", () => ({
  approveCommentAction: vi.fn(),
  rejectCommentAction: vi.fn(),
}));
vi.mock("@/lib/sanity/fetch", () => ({ getPostPathsByIds: async () => ({}) }));
vi.mock("@/lib/supabase/env", () => ({ isSupabaseConfigured: true }));
vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
  useRouter: () => ({ refresh: vi.fn() }),
}));

describe("página de curadoria", () => {
  beforeEach(() => {
    document.documentElement.setAttribute("data-theme", "light");
    mocks.auth.mockReset().mockResolvedValue({ user: { id: "1" } });
    mocks.listCommentsByStatus.mockReset().mockResolvedValue([]);
    mocks.redirect.mockClear();
  });

  afterEach(cleanup);

  it.each([null, {}])("sem sessão (%j), volta ao login sem ler comentário", async (session) => {
    mocks.auth.mockResolvedValue(session);

    await expect(AdminCommentsPage()).rejects.toThrow("redirect:/blog/admin");
    expect(mocks.listCommentsByStatus).not.toHaveBeenCalled();
  });

  it("com sessão, mostra o título, a volta ao admin, sair e as abas", async () => {
    render(await AdminCommentsPage());

    expect(screen.getByRole("heading", { level: 1, name: "Curadoria de comentários" })).toBeDefined();
    expect(screen.getByRole("link", { name: "← Admin" }).getAttribute("href")).toBe("/blog/admin");
    expect(within(screen.getByRole("banner")).getByRole("button", { name: "Sair" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Pendentes (0)" })).toBeDefined();
  });

  it("fica fora dos buscadores", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
