// Textos da página /competencias. O id de cada área é a âncora dela.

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

export const skillsPageContent = {
  title: "Competências",
  description:
    "Práticas, critérios e tecnologias aplicados em cada projeto, da primeira conversa ao sistema em uso.",
};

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
    id: "ia-produtos",
    name: "IA em produtos",
    summary:
      "Cada demanda é avaliada em conjunto para chegar à melhor abordagem de implementação de IA.",
    items: [
      {
        name: "Avaliação da demanda",
        text: "Conversa sobre o problema, os dados disponíveis e o resultado esperado. A ideia pode chegar ainda sem forma definida.",
      },
      {
        name: "Escolha da abordagem",
        text: "Modelos de IA, regras simples ou a combinação dos dois, considerando custo, prazo e precisão necessária.",
      },
      {
        name: "Teste com casos reais",
        text: "Protótipo pequeno para verificar a qualidade das respostas antes do desenvolvimento completo.",
      },
      {
        name: "Segurança e custo",
        text: "Proteção dos dados, revisão humana nas decisões importantes e limite de gasto combinado.",
      },
    ],
    details: [
      {
        term: "Possibilidades",
        text: "Triagem de solicitações, leitura de documentos, assistentes que consultam documentos da empresa e busca em linguagem natural, entre outras.",
      },
      { term: technologies, text: "Claude e outros LLMs por API." },
      { term: results, text: "Abordagem recomendada, resultado do teste e plano de desenvolvimento." },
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
        text: "Referência de 85% de cobertura e 75% em mutation testing, técnica que confirma se os testes percebem erros no código.",
      },
      {
        name: "Arquitetura protegida",
        text: "Verificação das dependências entre módulos a cada alteração, para manter o código gerado dentro da estrutura definida.",
      },
      {
        name: "Revisão humana",
        text: "Leitura e aprovação do código por uma pessoa antes de cada entrega.",
      },
    ],
    details: [
      { term: technologies, text: "Claude Code, Cursor, Stryker e dependency-cruiser." },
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
        text: "Experiência na coordenação de um time de quatro pessoas, do planejamento à entrega.",
      },
    ],
    details: [],
  },
];
