import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContactSection } from "@/components/layout/ContactSection";
import { captureButtonClick } from "@/lib/analytics/track";

vi.mock("@/lib/analytics/track", () => ({ captureButtonClick: vi.fn() }));
vi.mock("@/lib/contact/actions", () => ({ sendContactMessage: vi.fn() }));

const email = "gassantos.dev@gmail.com";
const writeText = vi.fn<(text: string) => Promise<void>>();

// O formulário vem antes e tem o próprio aviso: o da cópia é o último.
const status = () => screen.getAllByRole("status").at(-1)?.textContent;
const advance = (milliseconds: number) => act(() => vi.advanceTimersByTimeAsync(milliseconds));

async function copy() {
  fireEvent.click(screen.getByRole("button", { name: "Copiar e-mail" }));
  await advance(0);
}

describe("contato", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockReset().mockResolvedValue();
    vi.mocked(captureButtonClick).mockClear();
    vi.stubGlobal("navigator", { clipboard: { writeText } });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("tem a âncora, o título, o texto e os canais do design", () => {
    const { container } = render(<ContactSection />);

    expect(container.querySelector("section#contato")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "O que está travando a sua operação?" })).toBeDefined();
    expect(
      screen.getByText(
        "Um processo que toma tempo demais ou uma ideia ainda no começo já são bons motivos para conversar.",
      ),
    ).toBeDefined();
    expect(screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Aviso de privacidade", "/privacidade"],
      [email, `mailto:${email}?subject=Projeto`],
      ["LinkedIn", "https://www.linkedin.com/in/gassantosdev/"],
      ["GitHub", "https://github.com/gassantosdev"],
    ]);
  });

  it('copia o e-mail e avisa "E-mail copiado" por 2,5 s', async () => {
    render(<ContactSection />);
    expect(status()).toBe("");

    await copy();

    expect(writeText).toHaveBeenCalledWith(email);
    expect(status()).toBe("E-mail copiado");
    await advance(2_499);
    expect(status()).toBe("E-mail copiado");
    await advance(1);
    expect(status()).toBe("");
  });

  it("um novo clique recomeça a contagem", async () => {
    render(<ContactSection />);

    await copy();
    await advance(2_000);
    await copy();
    await advance(2_000);

    expect(status()).toBe("E-mail copiado");
  });

  it.each([
    ["sem permissão", () => writeText.mockRejectedValue(new DOMException("negado", "NotAllowedError"))],
    ["sem a área de transferência", () => vi.stubGlobal("navigator", {})],
  ])('%s, avisa "Não copiou"', async (_case, arrange) => {
    arrange();
    render(<ContactSection />);

    await copy();

    expect(status()).toBe("Não copiou");
    await advance(2_500);
    expect(status()).toBe("");
  });

  it("mantém os eventos de copiar e dos links", async () => {
    render(<ContactSection />);

    await copy();
    fireEvent.click(screen.getByRole("link", { name: email }));
    fireEvent.click(screen.getByRole("link", { name: "LinkedIn" }));

    const sent = vi.mocked(captureButtonClick).mock.calls.map(([click]) => [click.buttonId, click.location]);
    expect(sent).toEqual([
      ["contact_copy_email", "contact_section"],
      ["contact_e-mail", "contact_section"],
      ["contact_linkedin", "contact_section"],
    ]);
  });
});
