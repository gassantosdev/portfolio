import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorPage from "./error";
import NotFound, { metadata } from "./not-found";

const links = () =>
  screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")]);

const homeAndBlog = [
  ["Ir para o início", "/"],
  ["Ir para o blog", "/blog"],
];

describe("páginas de erro", () => {
  afterEach(cleanup);

  it("a 404 explica e leva ao início e ao blog, fora dos buscadores", () => {
    render(<NotFound />);

    expect(screen.getByRole("heading", { level: 1, name: "Página não encontrada" })).toBeDefined();
    expect(screen.getByText("O endereço pode ter mudado ou não existir mais.")).toBeDefined();
    expect(links()).toEqual(homeAndBlog);
    expect(metadata).toMatchObject({ title: "Página não encontrada", robots: { index: false } });
  });

  it("a de falha oferece tentar de novo e os mesmos links", () => {
    const retry = vi.fn();
    render(<ErrorPage error={new Error("falha")} retry={retry} />);

    expect(screen.getByRole("heading", { level: 1, name: "Algo deu errado" })).toBeDefined();
    expect(screen.getByText("Tente de novo em alguns instantes.")).toBeDefined();
    expect(links()).toEqual(homeAndBlog);
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("a de falha não mostra o erro técnico", () => {
    const error = Object.assign(new Error("conexão recusada em db.interno"), { digest: "123456" });
    const { container } = render(<ErrorPage error={error} retry={vi.fn()} />);

    expect(container.textContent).not.toContain("db.interno");
    expect(container.textContent).not.toContain("123456");
  });
});
