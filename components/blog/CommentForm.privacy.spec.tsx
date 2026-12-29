import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommentForm } from "@/components/blog/CommentForm";
import { captureSafe } from "@/lib/analytics/posthog-client";

const submitComment = vi.hoisted(() => vi.fn());

vi.mock("@/lib/comments/actions", () => ({ submitComment }));
vi.mock("@/lib/analytics/posthog-client", () => ({ captureSafe: vi.fn() }));

const meta = { postId: "post-1", postSlug: "um-post", postTitle: "Um post" };
const name = "Pessoa Fictícia";
const body = "Texto sigiloso fictício";

function fill() {
  const view = render(<CommentForm {...meta} />);
  fireEvent.change(screen.getByLabelText("Nome (opcional)"), { target: { value: name } });
  fireEvent.change(screen.getByLabelText("Comentário"), { target: { value: body } });
  return view;
}

function expectNoPersonalData(events: string[]) {
  const calls = vi.mocked(captureSafe).mock.calls;
  expect(calls.map(([event]) => event)).toEqual(events);
  expect(JSON.stringify(calls)).not.toContain(name);
  expect(JSON.stringify(calls)).not.toContain(body);

  const keys = calls.flatMap(([, properties]) => Object.keys(properties ?? {}));
  expect(keys.filter((key) => /^\$?ip(_hash)?$/.test(key))).toEqual([]);
}

describe("dados pessoais do comentário no PostHog", () => {
  afterEach(() => {
    cleanup();
    submitComment.mockReset();
    vi.mocked(captureSafe).mockReset();
  });

  it("não vão no envio", async () => {
    submitComment.mockResolvedValue({ ok: true, message: "Recebido!" });
    fill();

    fireEvent.click(screen.getByRole("button", { name: "Enviar comentário" }));
    await screen.findByRole("status");
    // O evento de envio sai num efeito, que pode rodar depois de o aviso aparecer.
    await waitFor(() => expect(captureSafe).toHaveBeenCalledTimes(2));

    expectNoPersonalData(["comment_form_started", "comment_form_submitted"]);
  });

  it("não vão no abandono", () => {
    fill().unmount();

    expectNoPersonalData(["comment_form_started", "comment_form_abandoned"]);
  });
});
