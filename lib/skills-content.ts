// Áreas da seção "Como o trabalho é feito", em /servicos.

export type SkillDetail = { term: string; text: string };

export type SkillArea = {
  id: string;
  name: string;
  summary: string;
  items: { name: string; text: string }[];
  details: SkillDetail[];
};

const technologies = "Tecnologias";
const results = "Resulta em";
const example = "Exemplo";

export const skillAreas: SkillArea[] = [
  {
    id: "produto",
    name: "Produto e discovery",
    summary: "Regras de negócio, levantamento de requisitos, validação e escolha da solução.",
    items: [
      {
        name: "Levantamento",
        text: "Conversas com a operação e os usuários para entender como o processo funciona hoje, com suas exceções e etapas manuais.",
      },
      {
        name: "Regras de negócio",
        text: "Regras escritas com os termos que a empresa já usa, os mesmos que aparecem no código. Exceções combinadas antes da estimativa.",
      },
      {
        name: "Critérios de aceitação",
        text: "Exemplos do comportamento esperado, no formato Dado, Quando, Então, que depois viram testes automatizados.",
      },
      {
        name: "Apoio à priorização",
        text: "Estimativas, riscos e dependências apresentados com clareza, para apoiar a decisão sobre a ordem das entregas.",
      },
    ],
    details: [
      {
        term: results,
        text: "Mapa do processo, lista de regras, critérios de aceitação e plano de entregas.",
      },
      {
        term: example,
        text: "Padronização e automação de um fluxo, com cerca de 60% menos tempo de configuração por operação.",
      },
    ],
  },
  {
    id: "arquitetura",
    name: "Arquitetura e backend",
    summary: "A arquitetura é definida de acordo com o problema e a demanda de cada projeto.",
    items: [
      {
        name: "Organização do código",
        text: "Clean Architecture, com portas e adaptadores, para regras complexas ou que mudam com frequência. Estrutura em camadas para casos mais simples.",
      },
      {
        name: "Monólito ou serviços",
        text: "Escolha feita pelo volume de uso, pelo tamanho das equipes e pelo custo de operação, com vantagens e limites de cada opção.",
      },
      {
        name: "Eventos e integrações",
        text: "Troca de dados imediata ou por filas, conforme o caso. Com filas, há novas tentativas, idempotência e rastreio das mensagens.",
      },
      {
        name: "Dados",
        text: "Banco relacional ou de documentos, conforme o uso. Modelagem, índices, migrações e otimização de consultas.",
      },
    ],
    details: [
      {
        term: technologies,
        text: "Node.js, NestJS, TypeScript, PostgreSQL, SQL Server, MongoDB, RabbitMQ, Docker e AWS.",
      },
      {
        term: results,
        text: "API documentada, decisões de arquitetura registradas e sistema publicado.",
      },
      {
        term: example,
        text: "Ajustes de arquitetura e de banco de dados, com o tempo de resposta das APIs de cerca de 4 s para menos de 400 ms.",
      },
    ],
  },
  {
    id: "ia",
    name: "IA no desenvolvimento",
    summary:
      "Agentes de IA aceleram a escrita do código. Especificação, arquitetura e aprovação ficam com uma pessoa responsável.",
    items: [
      {
        name: "Especificação primeiro",
        text: "Critérios de aceitação definidos antes de gerar o código, para que o agente saiba o que precisa ser entregue.",
      },
      {
        name: "Metas de qualidade",
        text: "Referência de 85% de cobertura, com testes que partem dos critérios de aceitação.",
      },
      {
        name: "Arquitetura protegida",
        text: "Revisão das dependências entre módulos a cada alteração, para manter o código gerado dentro da estrutura definida.",
      },
      {
        name: "Revisão humana",
        text: "Leitura e aprovação do código por uma pessoa antes de cada entrega.",
      },
    ],
    details: [
      { term: technologies, text: "Claude Code, Cursor, Antigravity e MCP." },
      {
        term: results,
        text: "Prazo menor para o sistema chegar a quem usa, com o mesmo critério de qualidade do código escrito à mão.",
      },
    ],
  },
  {
    id: "interface",
    name: "Interface e entrega",
    summary: "Das telas do sistema à coordenação da entrega.",
    items: [
      {
        name: "Frontend",
        text: "Interfaces em React e Next.js, de páginas públicas a painéis internos com grande volume de dados.",
      },
      {
        name: "Liderança técnica",
        text: "Experiência na coordenação de um time, do planejamento à entrega.",
      },
    ],
    details: [],
  },
];
