import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ServicesPage, { metadata } from "@/app/servicos/page";
import { footerContent } from "@/lib/content";

const services = [
  {
    name: "Sistemas sob medida",
    summary:
      "Aplicações web feitas para o processo da empresa, do levantamento de requisitos à publicação.",
    blocks: [
      [
        "Indicado para",
        "Operações que dependem de planilhas, mensagens ou ferramentas que não acompanham mais o processo.",
      ],
      [
        "Inclui",
        "Levantamento de requisitos, protótipo das telas principais, desenvolvimento, testes automatizados e publicação.",
      ],
      [
        "O que muda",
        "O andamento de cada caso fica visível para o time, sem depender de quem lembra de atualizar a planilha.",
      ],
    ],
  },
  {
    name: "Integrações",
    summary:
      "ERPs, meios de pagamento e serviços de parceiros trocando dados, mesmo quando cada sistema é de um fornecedor.",
    blocks: [
      [
        "Indicado para",
        "Dados digitados duas vezes, conciliação manual ou parceiros que enviam informações em formatos diferentes.",
      ],
      [
        "Inclui",
        "Verificação do que cada fornecedor permite (API, webhook ou arquivo), tratamento de falhas, registro de cada troca e alertas de erro.",
      ],
      [
        "O que muda",
        "A informação entra uma vez e chega igual a todos os sistemas. Quando um parceiro falha, o envio é refeito depois, sem perda.",
      ],
    ],
  },
  {
    name: "Painéis de gestão",
    summary:
      "Vendas, finanças e operação em uma só tela, com dados dos sistemas que a empresa já usa.",
    blocks: [
      [
        "Indicado para",
        "Relatórios montados à mão, números que não batem entre áreas e decisões que esperam o fechamento do mês.",
      ],
      [
        "Inclui",
        "Escolha dos indicadores com quem decide, coleta dos dados por API ou arquivo exportado, atualização automática e acesso por perfil.",
      ],
      ["O que muda", "A reunião começa pelo que fazer, porque todos olham para o mesmo número."],
    ],
  },
  {
    name: "IA aplicada",
    summary:
      "Espaço aberto para ideias e demandas com IA. A melhor abordagem é definida em conjunto.",
    blocks: [
      [
        "Indicado para",
        "Empresas que veem espaço para IA na operação ou no produto, mesmo sem uma solução definida.",
      ],
      [
        "Inclui",
        "Conversa sobre a demanda, análise de viabilidade, comparação de abordagens e teste com casos reais antes do desenvolvimento.",
      ],
      [
        "Possibilidades",
        "Triagem de solicitações, leitura de documentos, assistentes que consultam documentos da empresa e busca em linguagem natural, entre outras.",
      ],
      [
        "Segurança e custo",
        "Proteção dos dados, revisão humana nas decisões importantes e limite de gasto combinado.",
      ],
      ["Tecnologias", "Claude e outros LLMs por API."],
      [
        "O que muda",
        "A decisão de investir em IA passa a ter base em custo, prazo e resultado de teste.",
      ],
    ],
  },
];

describe("página de serviços", () => {
  afterEach(cleanup);

  it("publica título, descrição e endereço canônico", () => {
    expect(metadata).toMatchObject({
      title: { absolute: "Sistemas sob medida, integrações e IA | Gleydson Santos" },
      description: 
        "Sistemas sob medida, integrações, painéis de gestão e IA aplicada, com Node.js, NestJS, TypeScript, PostgreSQL, AWS, React e Next.js.",
      alternates: { canonical: "https://gsantos.dev.br/servicos" },
    });
  });

  it("tem um bloco para cada serviço do rodapé, na âncora do link", () => {
    const { container } = render(<ServicesPage />);

    const targets = footerContent.services.links.map(({ label, href }) => {
      const [path, anchor] = href.split("#");
      return [path, label, container.querySelector(`[id="${anchor}"]`)?.textContent];
    });

    expect(targets).toEqual(services.map(({ name }) => ["/servicos", name, name]));
  });

  it("abre com o título e a frase do design", () => {
    render(<ServicesPage />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Serviços");
    expect(
      screen.getByText(
        "Cada projeto começa pelo que precisa melhorar na operação e volta a esse ponto depois da publicação, para comparar.",
      ),
    ).toBeDefined();
  });

  it("mostra os quatro serviços e seus blocos, na ordem", () => {
    render(<ServicesPage />);

    const shown = services.map(({ name }) => {
      const region = screen.getByRole("region", { name });
      const terms = [...region.querySelectorAll("dt")];
      return {
        name: within(region).getByRole("heading", { level: 2 }).textContent,
        summary: region.querySelector("p")?.textContent,
        blocks: terms.map((term) => [term.textContent, term.nextElementSibling?.textContent]),
      };
    });

    expect(shown).toEqual(services);
  });

  it("mostra as quatro etapas de um projeto em lista numerada", () => {
    render(<ServicesPage />);

    const list = within(screen.getByRole("region", { name: "Etapas de um projeto" })).getByRole("list");
    const steps = within(list)
      .getAllByRole("listitem")
      .map((item) => [
        within(item).getByRole("heading", { level: 3 }).textContent,
        item.querySelector("p")?.textContent,
      ]);

    expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual(
      [
        ...services.map(({ name }) => name),
        "Etapas de um projeto",
        "Como o trabalho é feito",
        "Perguntas frequentes",
      ],
    );
    expect(list.tagName).toBe("OL");
    expect(steps).toEqual([
      [
        "Diagnóstico",
        "Conversa sobre o processo atual e o que precisa melhorar. Define como medir e se vale desenvolver.",
      ],
      ["Proposta", "Escopo, entregas, prazo e valor por escrito, com o que fica de fora."],
      ["Construção", "Entregas parciais com validação a cada etapa."],
      [
        "Publicação",
        "Entrada em produção, acompanhamento do uso e comparação com o ponto de partida.",
      ],
    ]);
  });

  it("responde às perguntas frequentes em um acordeão que começa no primeiro item", () => {
    render(<ServicesPage />);

    const region = screen.getByRole("region", { name: "Perguntas frequentes" });
    const items = [...region.querySelectorAll("details")];
    // A resposta fechada continua no HTML, onde buscadores e IAs a leem.
    const shown = items.map((item) => [
      item.querySelector("summary h3")?.textContent,
      item.querySelector("summary + p")?.textContent,
    ]);

    expect(items.map((item) => item.open)).toEqual([true, false, false, false, false]);
    // O mesmo nome em todos faz o navegador fechar os demais ao abrir um.
    expect(new Set(items.map((item) => item.getAttribute("name")))).toEqual(new Set(["perguntas"]));

    expect(shown).toEqual([
      [
        "Quanto custa um sistema sob medida?",
        "O valor depende do escopo: complexidade das regras, integrações, requisitos técnicos e infraestrutura necessária. Depois do diagnóstico, você recebe uma proposta com entregas, prazo e valor por escrito, incluindo o que fica de fora.",
      ],
      [
        "Quanto tempo leva um projeto?",
        "O prazo depende do escopo e é definido na proposta. Um projeto típico resolve um processo de uma área da empresa, com acesso por perfil, uma ou duas integrações e um painel de acompanhamento. Projetos maiores são divididos em etapas, cada uma com entrega utilizável.",
      ],
      [
        "Você atende empresas de outras cidades?",
        "Sim. O atendimento é a distância, para empresas de todo o Brasil.",
      ],
      [
        "O que acontece depois da entrega?",
        "Cada projeto tem um período de validação, definido na proposta, em que você testa o sistema e os ajustes do que foi combinado estão incluídos. Depois dele, melhorias e novas demandas são orçadas à parte.",
      ],
      [
        "O código e os dados ficam com a empresa?",
        "Sim. O código desenvolvido para o projeto e os dados são da sua empresa. Os custos para manter o sistema no ar, como hospedagem e serviços de terceiros, também ficam com ela.",
      ],
    ]);
  });
});
