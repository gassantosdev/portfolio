import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BlogPostList } from "@/components/blog/BlogPostList";

vi.mock("@/lib/analytics/track", () => ({
  captureBlogFilterApplied: vi.fn(),
  captureBlogPostClicked: vi.fn(),
}));

const posts = ["Primeiro artigo fictício", "Segundo artigo fictício"].map((title, index) => ({
  _id: String(index),
  slug: `artigo-ficticio-${index}`,
  title,
  publishedAt: "2030-01-10T12:00:00Z",
  date: "10 jan 2030",
  topic: "IA" as const,
}));

const revealable = () => screen.queryAllByRole("listitem").filter((item) => item.hasAttribute("data-reveal"));

const search = (value: string) => fireEvent.change(screen.getByRole("searchbox"), { target: { value } });

describe("lista do blog", () => {
  afterEach(cleanup);

  it("marca cada artigo para surgir ao rolar", () => {
    render(<BlogPostList posts={posts} />);

    expect(revealable()).toHaveLength(2);
  });

  it("depois de uma busca, não repete o efeito, nem ao limpá-la", () => {
    render(<BlogPostList posts={posts} />);

    search("primeiro");
    expect(revealable()).toHaveLength(0);

    search("");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(revealable()).toHaveLength(0);
  });

  it("depois de um filtro por tema, não repete o efeito", () => {
    render(<BlogPostList posts={posts} />);

    fireEvent.click(screen.getByRole("button", { name: "IA" }));

    expect(revealable()).toHaveLength(0);
  });
});
