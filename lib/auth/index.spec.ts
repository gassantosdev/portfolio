import type { NextAuthConfig, Profile } from "next-auth";
import { describe, expect, it, vi } from "vitest";
import "@/lib/auth";

const NextAuth = vi.hoisted(() => vi.fn<(config: unknown) => object>(() => ({})));

vi.mock("next-auth", () => ({ default: NextAuth }));
vi.mock("next-auth/providers/github", () => ({ default: { id: "github" } }));

const config = NextAuth.mock.calls[0][0] as NextAuthConfig;

function signIn(profile: object | undefined) {
  return config.callbacks?.signIn?.({ profile: profile as Profile, account: null, user: {} });
}

describe("login do admin", () => {
  it("usa o GitHub e a página de login do admin", () => {
    expect(config.providers).toEqual([{ id: "github" }]);
    expect(config.pages).toEqual({ signIn: "/blog/admin" });
  });

  it("deixa entrar só o GitHub autorizado", () => {
    vi.stubEnv("ALLOWED_GITHUB_ID", "111, 222");

    expect(signIn({ id: 111 })).toBe(true);
    expect(signIn({ id: 222 })).toBe(true);
    expect(signIn({ id: 333 })).toBe(false);
    expect(signIn({ id: "111" })).toBe(false);
    expect(signIn(undefined)).toBe(false);
  });

  it.each([undefined, "", "  ", "usuario"])("não deixa ninguém entrar com a lista %j", (list) => {
    vi.stubEnv("ALLOWED_GITHUB_ID", list);

    expect(signIn({ id: 111 })).toBe(false);
  });
});
