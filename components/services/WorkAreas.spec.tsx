import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ServicesPage from "@/app/servicos/page";

const areas = [
  {
    name: "Produto e discovery",
    summary: "Regras de negócio, levantamento de requisitos, validação e escolha da solução.",
    items: [
      [
        "Levantamento",
        "Conversas com a operação e os usuários para entender como o processo funciona hoje, com suas exceções e etapas manuais.",
      ],
      [
        "Regras de negócio",
        "Regras escritas com os termos que a empresa já usa, os mesmos que aparecem no código. Exceções combinadas antes da estimativa.",
      ],
      [
        "Critérios de aceitação",
        "Exemplos do comportamento esperado, no formato Dado, Quando, Então, que depois viram testes automatizados.",
      ],
      [
        "Apoio à priorização",
        "Estimativas, riscos e dependências apresentados com clareza, para apoiar a decisão sobre a ordem das entregas.",
      ],
    ],
    details: [
      ["Resulta em", "Mapa do processo, lista de regras, critérios de aceitação e plano de entregas."],
      [
        "Exemplo",
        "Padronização e automação de um fluxo, com cerca de 60% menos tempo de configuração por operação.",
      ],
    ],
  },
  {
    name: "Arquitetura e backend",
    summary: "A arquitetura é definida de acordo com o problema e a demanda de cada projeto.",
    items: [
      [
        "Organização do código",
        "Clean Architecture, com portas e adaptadores, para regras complexas ou que mudam com frequência. Estrutura em camadas para casos mais simples.",
      ],
      [
        "Monólito ou serviços",
        "Escolha feita pelo volume de uso, pelo tamanho das equipes e pelo custo de operação, com vantagens e limites de cada opção.",
      ],
      [
        "Eventos e integrações",
        "Troca de dados imediata ou por filas, conforme o caso. Com filas, há novas tentativas, idempotência e rastreio das mensagens.",
      ],
      [
        "Dados",
        "Banco relacional ou de documentos, conforme o uso. Modelagem, índices, migrações e otimização de consultas.",
      ],
    ],
    details: [
      [
        "Tecnologias",
        "Node.js, NestJS, TypeScript, PostgreSQL, SQL Server, MongoDB, RabbitMQ, Docker e AWS.",
      ],
      ["Resulta em", "API documentada, decisões de arquitetura registradas e sistema publicado."],
      [
        "Exemplo",
        "Ajustes de arquitetura e de banco de dados, com o tempo de resposta das APIs de cerca de 4 s para menos de 400 ms.",
      ],
    ],
  },
  {
    name: "IA no desenvolvimento",
    summary:
      "Agentes de IA aceleram a escrita do código. Especificação, arquitetura e aprovação ficam com uma pessoa responsável.",
    items: [
      [
        "Especificação primeiro",
        "Critérios de aceitação definidos antes de gerar o código, para que o agente saiba o que precisa ser entregue.",
      ],
      [
        "Metas de qualidade",
        "Referência de 85% de cobertura, com testes que partem dos critérios de aceitação.",
      ],
      [
        "Arquitetura protegida",
        "Revisão das dependências entre módulos a cada alteração, para manter o código gerado dentro da estrutura definida.",
      ],
      ["Revisão humana", "Leitura e aprovação do código por uma pessoa antes de cada entrega."],
    ],
    details: [
      ["Tecnologias", "Claude Code, Cursor, Antigravity e MCP."],
      [
        "Resulta em",
        "Prazo menor para o sistema chegar a quem usa, com o mesmo critério de qualidade do código escrito à mão.",
      ],
    ],
  },
  {
    name: "Interface e entrega",
    summary: "Das telas do sistema à coordenação da entrega.",
    items: [
      [
        "Frontend",
        "Interfaces em React e Next.js, de páginas públicas a painéis internos com grande volume de dados.",
      ],
      ["Liderança técnica", "Experiência na coordenação de um time, do planejamento à entrega."],
    ],
    details: [],
  },
];

describe("como o trabalho é feito", () => {
  afterEach(cleanup);

  const renderSection = () => {
    render(<ServicesPage />);
    return screen.getByRole("region", { name: "Como o trabalho é feito" });
  };

  it("fica depois das etapas e antes das perguntas, na âncora #competencias", () => {
    const region = renderSection();

    const titles = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
    expect(titles.slice(-3)).toEqual([
      "Etapas de um projeto",
      "Como o trabalho é feito",
      "Perguntas frequentes",
    ]);
    expect(within(region).getByRole("heading", { level: 2 }).id).toBe("competencias");
  });

  it("mostra as quatro áreas, com itens e detalhes, na ordem", () => {
    // A área fechada continua no HTML, onde buscadores e IAs a leem.
    const shown = [...renderSection().querySelectorAll("details")].map((area) => ({
      name: area.querySelector("summary h3")?.textContent,
      summary: area.querySelector("summary + div > p")?.textContent,
      items: [...area.querySelectorAll("h4")].map((heading) => [
        heading.textContent,
        heading.nextElementSibling?.textContent,
      ]),
      details: [...area.querySelectorAll("dt")].map((term) => [
        term.textContent,
        term.nextElementSibling?.textContent,
      ]),
    }));

    expect(shown).toEqual(areas);
  });

  it("começa com todas fechadas, em um acordeão separado do das perguntas", () => {
    const items = [...renderSection().querySelectorAll("details")];

    expect(items.map((item) => item.open)).toEqual([false, false, false, false]);
    expect(new Set(items.map((item) => item.getAttribute("name")))).toEqual(new Set(["competencias"]));
  });
});
