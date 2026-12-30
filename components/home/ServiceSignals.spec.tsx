import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ServiceSignals } from "@/components/home/ServiceSignals";

const pairs = [
  [
    "O controle depende de uma planilha que só uma pessoa entende.",
    "Sistemas sob medida",
    "O processo inteiro em um só lugar, com acesso por perfil e histórico do que foi feito.",
  ],
  [
    "A mesma informação é digitada em dois lugares.",
    "Integrações",
    "ERPs, bancos, pagamentos e parceiros trocando dados, mesmo com fornecedores diferentes.",
  ],
  [
    "Os números do mês levam dias para ficar prontos.",
    "Painéis de gestão",
    "Vendas, finanças e operação em uma só tela, com dados dos sistemas que a empresa já usa.",
  ],
  [
    "O time gasta horas lendo, classificando e respondendo.",
    "IA aplicada",
    "Documentos lidos, pedidos classificados e respostas prontas em menos tempo, com o time livre para decidir.",
  ],
];

describe("sinais de que a operação cresceu", () => {
  afterEach(cleanup);

  it("tem o título e a frase", () => {
    render(<ServiceSignals />);

    expect(screen.getByRole("region", { name: "Sinais de que a operação cresceu" })).toBeDefined();
    expect(screen.getByText("E o que você precisa fazer para não travar.")).toBeDefined();
  });

  it("mostra os quatro pares de sinal e serviço, na ordem", () => {
    render(<ServiceSignals />);

    const shown = screen.getAllByRole("listitem").map((item) => {
      const service = within(item).getByRole("heading", { level: 3 });
      const [signal, description] = item.querySelectorAll("p");
      return [signal.textContent, service.textContent, description.textContent];
    });
    expect(shown).toEqual(pairs);
  });

  it("leva cada serviço ao seu bloco", () => {
    render(<ServiceSignals />);

    const shown = screen
      .getAllByRole("heading", { level: 3 })
      .map((heading) => within(heading).getByRole("link").getAttribute("href"));
    expect(shown).toEqual([
      "/servicos#sob-medida",
      "/servicos#integracoes",
      "/servicos#paineis",
      "/servicos#ia-aplicada",
    ]);
  });

  it("leva aos serviços", () => {
    render(<ServiceSignals />);

    const link = screen.getByRole("link", { name: "Ver o que cada serviço inclui" });
    expect(link.getAttribute("href")).toBe("/servicos");
  });
});
