import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CommentModerationPanel } from "@/components/admin/CommentModerationPanel";
import type { Comment, CommentStatus } from "@/lib/comments/types";

const mocks = vi.hoisted(() => ({
  approve: vi.fn(),
  reject: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("@/lib/comments/admin-actions", () => ({
  approveCommentAction: mocks.approve,
  rejectCommentAction: mocks.reject,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));

const comment = (status: CommentStatus, extra: Partial<Comment> = {}): Comment => ({
  id: `id-${status}`,
  post_id: "post-1",
  post_slug: "slug-antigo",
  post_title: "Título antigo",
  author_name: `Pessoa ${status}`,
  body: `Texto ${status}`,
  status,
  created_at: "2026-12-29T12:00:00Z",
  approved_at: null,
  rejected_at: null,
  rejection_reason: null,
  moderated_by: null,
  ip_hash: null,
  notification_sent_at: "2026-12-29T12:00:00Z",
  notification_error: null,
  ...extra,
});

function renderPanel(extra: Partial<Comment> = {}) {
  render(
    <CommentModerationPanel
      pending={[comment("pending", extra)]}
      approved={[comment("approved")]}
      rejected={[comment("rejected", { rejection_reason: "Motivo antigo" })]}
      postPaths={{ "post-1": { slug: "um-post", title: "Um post" } }}
    />,
  );
}

const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const queryButton = (name: string) => screen.queryByRole("button", { name });
const openTab = (name: string) => fireEvent.click(button(`${name} (1)`));
const reasonField = () => screen.getByLabelText<HTMLTextAreaElement>("Motivo da rejeição");
const status = () => screen.getByRole("status").textContent;
const alert = () => screen.getByRole("alert").textContent;

describe("painel de comentários", () => {
  beforeEach(() => {
    mocks.approve.mockReset().mockResolvedValue({ ok: true });
    mocks.reject.mockReset().mockResolvedValue({ ok: true });
    mocks.refresh.mockReset();
  });

  afterEach(cleanup);

  it("começa nos pendentes e marca a aba escolhida", () => {
    renderPanel();
    const tabs = within(screen.getByRole("group", { name: "Situação dos comentários" }));
    const pressed = () =>
      tabs
        .getAllByRole("button")
        .filter((tab) => tab.getAttribute("aria-pressed") === "true")
        .map((tab) => tab.textContent);

    expect(pressed()).toEqual(["Pendentes (1)"]);
    expect(screen.getByText("Texto pending")).toBeDefined();
    expect(screen.getByRole("link", { name: "Ver post" }).getAttribute("href")).toBe("/blog/um-post");

    openTab("Rejeitados");

    expect(pressed()).toEqual(["Rejeitados (1)"]);
    expect(screen.queryByText("Texto pending")).toBeNull();
    expect(screen.getByText("Motivo: Motivo antigo")).toBeDefined();
  });

  it.each([
    ["Pendentes", "id-pending", true, true],
    ["Aprovados", "id-approved", false, true],
    ["Rejeitados", "id-rejected", true, false],
  ])("na aba %s, oferece só as ações dela", (tab, _id, canApprove, canReject) => {
    renderPanel();
    openTab(tab);

    expect(queryButton("Aprovar") !== null).toBe(canApprove);
    expect(queryButton("Rejeitar") !== null).toBe(canReject);
  });

  it.each([
    ["Pendentes", "id-pending"],
    ["Rejeitados", "id-rejected"],
  ])("aprova na aba %s, anuncia e atualiza", async (tab, id) => {
    renderPanel();
    openTab(tab);

    fireEvent.click(button("Aprovar"));

    await waitFor(() => expect(status()).toBe("Comentário aprovado."));
    expect(mocks.approve).toHaveBeenCalledExactlyOnceWith(id);
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it.each([
    ["Pendentes", "id-pending"],
    ["Aprovados", "id-approved"],
  ])("rejeita com motivo na aba %s", async (tab, id) => {
    renderPanel();
    openTab(tab);

    fireEvent.click(button("Rejeitar"));
    fireEvent.change(reasonField(), { target: { value: "Motivo fictício" } });
    fireEvent.click(button("Confirmar rejeição"));

    await waitFor(() => expect(status()).toBe("Comentário rejeitado."));
    expect(mocks.reject).toHaveBeenCalledExactlyOnceWith(id, "Motivo fictício");
    expect(mocks.refresh).toHaveBeenCalled();
    expect(screen.queryByLabelText("Motivo da rejeição")).toBeNull();
  });

  it.each(["", "  ", "ab", " a "])("com o motivo %j, não envia", (reason) => {
    renderPanel();
    fireEvent.click(button("Rejeitar"));
    fireEvent.change(reasonField(), { target: { value: reason } });

    expect(button("Confirmar rejeição").disabled).toBe(true);
    fireEvent.click(button("Confirmar rejeição"));
    expect(mocks.reject).not.toHaveBeenCalled();
  });

  it("cancelar fecha o motivo e abrir de novo começa vazio", () => {
    renderPanel();
    fireEvent.click(button("Rejeitar"));
    fireEvent.change(reasonField(), { target: { value: "Motivo fictício" } });

    fireEvent.click(button("Cancelar"));
    expect(screen.queryByLabelText("Motivo da rejeição")).toBeNull();

    fireEvent.click(button("Rejeitar"));
    expect(reasonField().value).toBe("");
  });

  it("anuncia o erro ao aprovar, sem atualizar", async () => {
    mocks.approve.mockResolvedValue({ ok: false, error: "Falha fictícia" });
    renderPanel();
    expect(alert()).toBe("");

    fireEvent.click(button("Aprovar"));

    await waitFor(() => expect(alert()).toBe("Falha fictícia"));
    expect(status()).toBe("");
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("anuncia o erro ao rejeitar e mantém o motivo", async () => {
    mocks.reject.mockResolvedValue({ ok: false, error: "Falha fictícia" });
    renderPanel();
    fireEvent.click(button("Rejeitar"));
    fireEvent.change(reasonField(), { target: { value: "Motivo fictício" } });

    fireEvent.click(button("Confirmar rejeição"));

    await waitFor(() => expect(alert()).toBe("Falha fictícia"));
    expect(reasonField().value).toBe("Motivo fictício");
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("avisa quando a notificação não foi enviada", () => {
    renderPanel({ notification_sent_at: null, notification_error: "erro fictício" });

    expect(screen.getByText("Notificação não enviada: erro fictício")).toBeDefined();
  });

  it("mostra o texto do comentário como foi escrito", () => {
    renderPanel({ body: "2 < 3 && List<String>" });

    expect(screen.getByText("2 < 3 && List<String>")).toBeDefined();
  });

  it("avisa quando a aba está vazia", () => {
    render(<CommentModerationPanel pending={[]} approved={[]} rejected={[]} postPaths={{}} />);

    expect(screen.getByText("Nenhum comentário nesta aba.")).toBeDefined();
  });
});
