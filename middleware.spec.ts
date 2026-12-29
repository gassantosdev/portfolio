import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import middleware, { config } from "./middleware";

// Sem o Auth.js, o middleware recebe a sessão pronta em `request.auth`.
vi.mock("@/lib/auth", () => ({ auth: (handler: unknown) => handler }));

type Handler = (request: NextRequest & { auth: object | null }) => Response;

function visit(path: string, session: object | null = null) {
  const request = new NextRequest(`https://exemplo.test${path}`);
  return (middleware as unknown as Handler)(Object.assign(request, { auth: session }));
}

const location = (response: Response) =>
  response.headers.get("location")?.replace("https://exemplo.test", "") ?? null;

describe("middleware", () => {
  it.each([
    ["/admin", "/blog/admin"],
    ["/admin/comentarios", "/blog/admin/comentarios"],
    ["/blog/studio", "/blog/admin/studio"],
    ["/blog/studio/structure", "/blog/admin/studio/structure"],
  ])("redireciona %s para %s", (from, to) => {
    const response = visit(from);

    expect(response.status).toBe(307);
    expect(location(response)).toBe(to);
  });

  it.each(["/blog/admin/comentarios", "/blog/admin/studio"])(
    "manda %s sem sessão de volta ao login",
    (path) => {
      expect(location(visit(path))).toBe("/blog/admin");
    },
  );

  it("libera o admin com sessão e a própria página de login", () => {
    expect(location(visit("/blog/admin/comentarios", { user: {} }))).toBeNull();
    expect(location(visit("/blog/admin"))).toBeNull();
  });

  it("roda nos mesmos endereços", () => {
    expect(config.matcher).toEqual([
      "/admin/:path*",
      "/blog/admin/:path*",
      "/blog/studio",
      "/blog/studio/:path*",
    ]);
  });
});
