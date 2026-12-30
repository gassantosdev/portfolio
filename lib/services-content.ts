// Textos da página /servicos. O id de cada serviço é a âncora usada pelo início e pelo rodapé.

export type ServiceDetail = { term: string; text: string; isHighlighted?: boolean };

export type Service = {
  id: string;
  name: string;
  summary: string;
  details: ServiceDetail[];
};

const suitedFor = "Indicado para";
const includes = "Inclui";
const possibilities = "Possibilidades";
const whatChanges = "O que muda";

export const servicesPageContent = {
  title: "Serviços",
  description:
    "Cada projeto começa pelo que precisa melhorar na operação e volta a esse ponto depois da publicação, para comparar.",
};

export const services: Service[] = [
  {
    id: "sob-medida",
    name: "Sistemas sob medida",
    summary:
      "Aplicações web feitas para o processo da empresa, do levantamento de requisitos à publicação.",
    details: [
      {
        term: suitedFor,
        text: "Operações que dependem de planilhas, mensagens ou ferramentas que não acompanham mais o processo.",
      },
      {
        term: includes,
        text: "Levantamento de requisitos, protótipo das telas principais, desenvolvimento, testes automatizados e publicação.",
      },
      {
        term: whatChanges,
        text: "O andamento de cada caso fica visível para o time, sem depender de quem lembra de atualizar a planilha.",
        isHighlighted: true,
      },
    ],
  },
  {
    id: "integracoes",
    name: "Integrações",
    summary:
      "ERPs, meios de pagamento e serviços de parceiros trocando dados, mesmo quando cada sistema é de um fornecedor.",
    details: [
      {
        term: suitedFor,
        text: "Dados digitados duas vezes, conciliação manual ou parceiros que enviam informações em formatos diferentes.",
      },
      {
        term: includes,
        text: "Verificação do que cada fornecedor permite (API, webhook ou arquivo), tratamento de falhas, registro de cada troca e alertas de erro.",
      },
      {
        term: whatChanges,
        text: "A informação entra uma vez e chega igual a todos os sistemas. Quando um parceiro falha, o envio é refeito depois, sem perda.",
        isHighlighted: true,
      },
    ],
  },
  {
    id: "paineis",
    name: "Painéis de gestão",
    summary:
      "Vendas, finanças e operação em uma só tela, com dados dos sistemas que a empresa já usa.",
    details: [
      {
        term: suitedFor,
        text: "Relatórios montados à mão, números que não batem entre áreas e decisões que esperam o fechamento do mês.",
      },
      {
        term: includes,
        text: "Escolha dos indicadores com quem decide, coleta dos dados por API ou arquivo exportado, atualização automática e acesso por perfil.",
      },
      {
        term: whatChanges,
        text: "A reunião começa pelo que fazer, porque todos olham para o mesmo número.",
        isHighlighted: true,
      },
    ],
  },
  {
    id: "ia-aplicada",
    name: "IA aplicada",
    summary:
      "Espaço aberto para ideias e demandas com IA. A melhor abordagem é definida em conjunto.",
    details: [
      {
        term: suitedFor,
        text: "Empresas que veem espaço para IA na operação ou no produto, mesmo sem uma solução definida.",
      },
      {
        term: includes,
        text: "Conversa sobre a demanda, análise de viabilidade, comparação de abordagens e teste com casos reais antes do desenvolvimento.",
      },
      {
        term: possibilities,
        text: "Triagem de solicitações, leitura de documentos, assistentes que consultam documentos da empresa e busca em linguagem natural, entre outras.",
      },
      {
        term: whatChanges,
        text: "A decisão de investir em IA passa a ter base em custo, prazo e resultado de teste.",
        isHighlighted: true,
      },
    ],
  },
];

export const projectStepsContent = {
  id: "etapas",
  title: "Etapas de um projeto",
  steps: [
    {
      name: "Diagnóstico",
      text: "Conversa sobre o processo atual e o que precisa melhorar. Define como medir e se vale desenvolver.",
    },
    { name: "Proposta", text: "Escopo, entregas, prazo e valor por escrito, com o que fica de fora." },
    { name: "Construção", text: "Entregas parciais em ambiente de teste, com validação a cada etapa." },
    {
      name: "Publicação",
      text: "Entrada em produção, acompanhamento do uso e comparação com o ponto de partida.",
    },
  ],
};
