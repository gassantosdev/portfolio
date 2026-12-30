import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteChrome } from "@/components/layout/SiteChrome";

const route = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
vi.mock("@/components/layout/SiteHeader", () => ({ SiteHeader: () => <header /> }));

const renderChrome = () =>
  render(
    <SiteChrome closing={<div>fim da página</div>}>
      <p>conteúdo</p>
    </SiteChrome>,
  );

describe("moldura do site", () => {
  afterEach(cleanup);

  it.each(["/", "/blog", "/blog/um-artigo"])("em %s, põe o fim da página fora do main", (pathname) => {
    route.pathname = pathname;

    renderChrome();

    expect(screen.getByRole("main").textContent).toBe("conteúdo");
    expect(screen.getByText("fim da página")).toBeDefined();
  });

  it.each(["/blog/admin", "/blog/admin/studio"])("em %s, não põe nada", (pathname) => {
    route.pathname = pathname;

    renderChrome();

    expect(screen.queryByText("fim da página")).toBeNull();
  });
});
