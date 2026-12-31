import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/layout/ContactForm";
import { captureButtonClick } from "@/lib/analytics/track";

const sendContactMessage = vi.hoisted(() => vi.fn());

vi.mock("@/lib/contact/actions", () => ({ sendContactMessage }));
vi.mock("@/lib/analytics/track", () => ({ captureButtonClick: vi.fn() }));

const texts = {
  "Sistema sob medida":
    "Olá, Gleydson. Quero conversar sobre um sistema sob medida. Hoje o processo funciona assim: ",
  "Integração":
    "Olá, Gleydson. Quero conversar sobre integração de sistemas. Hoje os sistemas que precisam conversar são: ",
  "Painel de gestão":
    "Olá, Gleydson. Quero conversar sobre um painel de gestão. Hoje os números que preciso acompanhar vêm de: ",
  "IA aplicada": "Olá, Gleydson. Quero conversar sobre IA aplicada. Hoje a tarefa que mais toma tempo é: ",
  "Ainda não sei": "Olá, Gleydson. Ainda não sei qual é a melhor solução. O que acontece hoje é: ",
};

const radio = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });
const messageField = () => screen.getByLabelText<HTMLTextAreaElement>("Sua mensagem");
const emailField = () => screen.getByLabelText<HTMLInputElement>("Seu e-mail");
const nameField = () => screen.getByLabelText<HTMLInputElement>("Seu nome (opcional)");
const button = () => screen.getByRole<HTMLButtonElement>("button");
const type = (field: HTMLElement, value: string) => fireEvent.change(field, { target: { value } });

function fill() {
  fireEvent.click(radio("Integração"));
  type(messageField(), "Mensagem fictícia de teste");
  type(emailField(), "visitante@example.com");
  type(nameField(), "Pessoa Fictícia");
}

beforeEach(() => {
  sendContactMessage.mockReset();
  vi.mocked(captureButtonClick).mockClear();
});

afterEach(cleanup);

describe("opções do contato", () => {
  it("são cinco, do mesmo grupo e nenhuma começa marcada", () => {
    render(<ContactForm />);

    const radios = screen.getAllByRole<HTMLInputElement>("radio");
    expect(radios.map((item) => item.labels?.[0]?.textContent)).toEqual(Object.keys(texts));
    expect(new Set(radios.map((item) => item.name))).toEqual(new Set(["option"]));
    expect(radios.some((item) => item.checked || item.required)).toBe(false);
    expect(screen.getByRole("group", { name: "Assunto (opcional)" })).toBeDefined();
    expect(messageField().value).toBe("");
  });

  it.each(Object.entries(texts))("%s preenche o seu texto", (option, text) => {
    render(<ContactForm />);

    fireEvent.click(radio(option));

    expect(messageField().value).toBe(text);
  });

  it("trocar de opção troca o texto que não foi editado", () => {
    render(<ContactForm />);

    fireEvent.click(radio("Integração"));
    fireEvent.click(radio("IA aplicada"));

    expect(messageField().value).toBe(texts["IA aplicada"]);
  });

  it.each([
    ["o texto pronto com acréscimo", `${texts["Integração"]}ERP e loja`],
    ["o texto escrito do zero", "Preciso de ajuda"],
  ])("trocar de opção mantém %s", (_case, written) => {
    render(<ContactForm />);
    fireEvent.click(radio("Integração"));
    type(messageField(), written);

    fireEvent.click(radio("IA aplicada"));

    expect(messageField().value).toBe(written);
    expect(radio("IA aplicada").checked).toBe(true);
  });
});

describe("envio do contato", () => {
  it("tem os limites dos campos", () => {
    render(<ContactForm />);

    expect([messageField().required, messageField().minLength, messageField().maxLength]).toEqual([true, 10, 3000]);
    expect([emailField().type, emailField().required, emailField().maxLength]).toEqual(["email", true, 254]);
    expect([nameField().required, nameField().maxLength]).toEqual([false, 80]);
  });

  it("no sucesso, envia os campos, limpa tudo e anuncia", async () => {
    sendContactMessage.mockResolvedValue({ ok: true, message: "Mensagem enviada. Obrigado por escrever." });
    render(<ContactForm />);
    fill();

    fireEvent.click(button());

    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Mensagem enviada. Obrigado por escrever."),
    );
    expect(Object.fromEntries(sendContactMessage.mock.calls[0][1] as FormData)).toEqual({
      option: "integracao",
      message: "Mensagem fictícia de teste",
      email: "visitante@example.com",
      name: "Pessoa Fictícia",
      website: "",
    });
    expect([messageField().value, emailField().value, nameField().value]).toEqual(["", "", ""]);
    expect(screen.getAllByRole<HTMLInputElement>("radio").some((item) => item.checked)).toBe(false);
  });

  it.each([
    ["na falha", "Não foi possível enviar a mensagem. Tente de novo ou escreva para gassantos.dev@gmail.com."],
    [
      "no limite",
      "Você já enviou uma mensagem há menos de uma hora. Tente mais tarde ou escreva para gassantos.dev@gmail.com.",
    ],
  ])("%s, mantém o que foi escrito e mostra o e-mail", async (_case, message) => {
    sendContactMessage.mockResolvedValue({ ok: false, message });
    render(<ContactForm />);
    fill();

    fireEvent.click(button());

    expect((await screen.findByRole("alert")).textContent).toBe(message);
    expect(messageField().value).toBe("Mensagem fictícia de teste");
    expect(emailField().value).toBe("visitante@example.com");
    expect(nameField().value).toBe("Pessoa Fictícia");
    expect(radio("Integração").checked).toBe(true);
    expect(captureButtonClick).not.toHaveBeenCalled();
  });

  it.each([
    ["message", messageField],
    ["email", emailField],
    ["name", nameField],
  ])("liga o erro de %s ao campo", async (field, control) => {
    sendContactMessage.mockResolvedValue({ ok: false, message: "Erro fictício", field });
    render(<ContactForm />);
    fill();

    fireEvent.click(button());

    const alert = await screen.findByRole("alert");
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(control().getAttribute("aria-invalid")).toBe("true");
    expect(control().getAttribute("aria-describedby")?.split(" ")).toContain(alert.id);
  });

  it("desabilita o botão durante o envio: dois cliques geram um envio só", async () => {
    let finish: (state: { ok: boolean; message: string }) => void = () => {};
    sendContactMessage.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    render(<ContactForm />);
    fill();

    fireEvent.click(button());
    fireEvent.click(button());

    expect(button().disabled).toBe(true);
    expect(button().textContent).toBe("Enviando...");
    await act(async () => finish({ ok: true, message: "ok" }));
    expect(sendContactMessage).toHaveBeenCalledTimes(1);
    expect(button().textContent).toBe("Enviar mensagem");
  });

  it("registra o envio sem nenhum dado digitado", async () => {
    sendContactMessage.mockResolvedValue({ ok: true, message: "ok" });
    render(<ContactForm />);
    fill();

    fireEvent.click(button());

    await waitFor(() => expect(captureButtonClick).toHaveBeenCalledTimes(1));
    expect(vi.mocked(captureButtonClick).mock.calls[0][0]).toEqual({
      buttonId: "contact_form_submit",
      buttonLabel: "Enviar mensagem",
      location: "contact_section",
    });
  });

  it("esconde o campo armadilha", () => {
    const { container } = render(<ContactForm />);

    const trap = container.querySelector<HTMLInputElement>('input[name="website"]');
    expect(trap?.tabIndex).toBe(-1);
    expect(trap?.getAttribute("aria-hidden")).toBe("true");
  });

  it("leva ao aviso de privacidade, abaixo do botão", () => {
    render(<ContactForm />);

    const link = screen.getByRole("link", { name: "Aviso de privacidade" });
    expect(link.getAttribute("href")).toBe("/privacidade");
    expect(button().compareDocumentPosition(link)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
