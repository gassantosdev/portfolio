import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import SkillsPage, { metadata } from "@/app/competencias/page";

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
    name: "IA em produtos",
    summary:
      "Cada demanda é avaliada em conjunto para chegar à melhor abordagem de implementação de IA.",
    items: [
      [
        "Avaliação da demanda",
        "Conversa sobre o problema, os dados disponíveis e o resultado esperado. A ideia pode chegar ainda sem forma definida.",
      ],
      [
        "Escolha da abordagem",
        "Modelos de IA, regras simples ou a combinação dos dois, considerando custo, prazo e precisão necessária.",
      ],
      [
        "Teste com casos reais",
        "Protótipo pequeno para verificar a qualidade das respostas antes do desenvolvimento completo.",
      ],
      [
        "Segurança e custo",
        "Proteção dos dados, revisão humana nas decisões importantes e limite de gasto combinado.",
      ],
    ],
    details: [
      [
        "Possibilidades",
        "Triagem de solicitações, leitura de documentos, assistentes que consultam documentos da empresa e busca em linguagem natural, entre outras.",
      ],
      ["Tecnologias", "Claude e outros LLMs por API."],
      ["Resulta em", "Abordagem recomendada, resultado do teste e plano de desenvolvimento."],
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
      [
        "Liderança técnica",
        "Experiência na coordenação de um time, do planejamento à entrega.",
      ],
    ],
    details: [],
  },
];

describe("página de competências", () => {
  afterEach(cleanup);

  it("publica título, descrição e endereço canônico", () => {
    expect(metadata).toMatchObject({
      title: { absolute: "Backend, arquitetura e IA | Gleydson Santos" },
      description: 
        "Produto, arquitetura, backend e IA no desenvolvimento, com Node.js, NestJS, TypeScript, PostgreSQL, AWS, React e Next.js.",
      alternates: { canonical: "https://gsantos.dev.br/competencias" },
    });
  });

  it("abre com o título e a frase do design", () => {
    render(<SkillsPage />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Competências");
    expect(
      screen.getByText(
        "Práticas, critérios e tecnologias aplicados em cada projeto, da primeira conversa ao sistema em uso.",
      ),
    ).toBeDefined();
  });

  it("mostra as cinco áreas, com itens e detalhes, na ordem", () => {
    render(<SkillsPage />);

    expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual(
      areas.map(({ name }) => name),
    );

    const shown = areas.map(({ name }) => {
      const region = screen.getByRole("region", { name });
      return {
        name: within(region).getByRole("heading", { level: 2 }).textContent,
        summary: region.querySelector("p")?.textContent,
        items: within(region)
          .getAllByRole("heading", { level: 3 })
          .map((heading) => [heading.textContent, heading.nextElementSibling?.textContent]),
        details: [...region.querySelectorAll("dt")].map((term) => [
          term.textContent,
          term.nextElementSibling?.textContent,
        ]),
      };
    });

    expect(shown).toEqual(areas);
  });

  it("dá uma âncora própria a cada área", () => {
    render(<SkillsPage />);

    expect(
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.id),
    ).toEqual(["produto", "arquitetura", "ia-produtos", "ia", "interface"]);
  });
});
