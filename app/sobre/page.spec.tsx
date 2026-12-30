import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AboutPage, { metadata } from "@/app/sobre/page";

const findAboutPhoto = vi.hoisted(() => vi.fn());

vi.mock("@/lib/about-photo", () => ({ findAboutPhoto }));

const opening =
  "Desenvolvedor de software com mais de 5 anos de experiência, do frontend em React a APIs, dados e arquitetura, com atuação também como líder técnico.";

function readRows(name: string) {
  const region = screen.getByRole("region", { name });
  return within(region)
    .getAllByRole("listitem")
    .map((item) => [...item.children].map((column) => column.textContent));
}

describe("página sobre", () => {
  beforeEach(() => findAboutPhoto.mockReturnValue(null));
  afterEach(cleanup);

  it("publica título, a primeira frase como descrição e o endereço canônico", () => {
    expect(metadata).toMatchObject({
      title: { absolute: "Sobre Gleydson Santos, desenvolvedor de software" },
      description: opening,
      alternates: { canonical: "https://gsantos.dev.br/sobre" },
    });
  });

  it("abre com o título e a apresentação, na ordem", () => {
    const { container } = render(<AboutPage />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Sobre");
    const intro = container.querySelector("h1")?.parentElement;
    expect([...(intro?.querySelectorAll("p") ?? [])].map((p) => p.textContent)).toEqual([
      opening,
      "Atuação concentrada em backend e perto do produto, em sistemas dos setores financeiro, bancário e imobiliário, do crédito consignado e Pix ao monitoramento de recebíveis. São áreas em que uma regra mal interpretada tem custo direto para quem usa.",
      "A prestação de serviços é feita pela G Santos Soluções Tecnológicas. Convites para integrar times também são bem-vindos.",
    ]);
  });

  it("mostra as seções e os princípios, na ordem", () => {
    render(<AboutPage />);

    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Princípios de trabalho",
      "Experiência",
      "Formação",
    ]);
    const principles = screen.getByRole("region", { name: "Princípios de trabalho" });
    expect(principles.querySelector("p")?.textContent).toBe(
      "Clareza antes de velocidade, e cuidado com o que vai para produção.",
    );
    expect(
      within(principles)
        .getAllByRole("heading", { level: 3 })
        .map((h) => [h.textContent, h.nextElementSibling?.textContent]),
    ).toEqual([
      ["Dúvidas cedo", "Perguntas no início, quando mudar de ideia ainda custa pouco."],
      ["Decisões registradas", "Motivo, custo e alternativas descartadas ficam por escrito."],
      ["Medição", "Comparação com o ponto de partida antes de dar uma melhoria por concluída."],
      ["Estudo contínuo", "Foco atual em engenharia com IA e nuvem com AWS."],
    ]);
  });

  it("lista anos, cargos e empresas da experiência, na ordem", () => {
    render(<AboutPage />);

    expect(readRows("Experiência")).toEqual([
      ["Desde 08/2026", "Backend, Trino Pagamentos"],
      ["10/2025 a 02/2026", "Full-stack, AutoInsp"],
      ["04/2025 a 08/2025", "Backend, MB Labs"],
      ["06/2022 a 06/2026", "Full-stack e Tech Lead, Trinus Co"],
      ["08/2021 a 05/2022", "React, Confi"],
    ]);
  });

  it("lista anos, cursos e instituições da formação, na ordem", () => {
    render(<AboutPage />);

    expect(readRows("Formação")).toEqual([
      ["2023 a 2025", "MBA em Arquitetura FullCycle, Faculdade Full Cycle de Tecnologia"],
      ["2021 a 2022", "Pós em Engenharia de Software, Estácio"],
      ["2014 a 2018", "Bacharelado em Sistemas de Informação, CESMAC"],
    ]);
  });

  it("sem foto, não mostra imagem nem a moldura dela", () => {
    const { container } = render(<AboutPage />);

    expect(screen.queryByRole("img")).toBeNull();
    const intro = container.querySelector("h1")?.parentElement;
    expect(intro?.parentElement?.children).toHaveLength(1);
  });

  it("com foto, mostra a imagem com texto alternativo", () => {
    findAboutPhoto.mockReturnValue("/foto-ficticia.jpg");

    render(<AboutPage />);

    const photo = screen.getByRole("img", { name: "Foto de Gleydson Santos" });
    expect(photo.getAttribute("src")).toContain("foto-ficticia.jpg");
  });
});
