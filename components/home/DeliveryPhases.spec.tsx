import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DeliveryPhases } from "@/components/home/DeliveryPhases";

const phases = [
  ["Discovery", "Mapa do processo, glossário do domínio e escopo priorizado por produto"],
  ["Especificação", "Especificação executável e contratos de API versionados"],
  ["Arquitetura", "Arquitetura proposta, com a justificativa e as alternativas descartadas"],
  ["Desenvolvimento", "Funcionalidade completa validada a cada incremento"],
  ["Qualidade", "Relatório de testes e de métricas por versão"],
  ["Produção", "Sistema no ar, documentado e pronto para os próximos passos"],
];

describe("do problema de negócio à produção", () => {
  afterEach(cleanup);

  it("tem o título e a frase", () => {
    render(<DeliveryPhases />);

    expect(screen.getByRole("region", { name: "Do problema de negócio à produção" })).toBeDefined();
    expect(screen.getByText("Seis fases, cada uma com uma entrega que pode ser conferida.")).toBeDefined();
  });

  it("mostra as seis fases com a entrega, na ordem, em lista numerada", () => {
    render(<DeliveryPhases />);

    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    const shown = within(list)
      .getAllByRole("listitem")
      .map((item) => [
        within(item).getByRole("heading", { level: 3 }).textContent,
        within(item).getByText("Entrega:").parentElement?.textContent,
      ]);
    expect(shown).toEqual(phases.map(([name, delivery]) => [name, `Entrega: ${delivery}`]));
  });

  it("em Qualidade, promete só as metas que são medidas", () => {
    render(<DeliveryPhases />);

    expect(
      screen.getByText(
        "Testes de unidade, integração e aceitação a cada entrega. Meta de 85% de cobertura, com revisão das dependências entre módulos.",
      ),
    ).toBeDefined();
  });

  it("leva a como o trabalho é feito", () => {
    render(<DeliveryPhases />);

    const link = screen.getByRole("link", { name: "Ver como o trabalho é feito" });
    expect(link.getAttribute("href")).toBe("/servicos#competencias");
  });
});
