import { projects } from "@/lib/projects";
import { services } from "@/lib/services-content";

export const siteConfig = {
  name: "Gleydson Santos",
  title: "Engenheiro de software",
  description:
    "Engenheiro de Software Backend e Fullstack com Node.js, NestJS e TypeScript — arquitetura limpa, testes e entrega com impacto mensurável.",
  url: "https://gsantos.dev.br",
  locale: "pt_BR",
};

export type NavItem = { label: string; href: string };

// Sem projetos, a página não existe: o menu e o rodapé não levam a ela.
const portfolioLinks: NavItem[] =
  projects.length > 0 ? [{ label: "Portfólio", href: "/portfolio" }] : [];

export const navigation: NavItem[] = [
  { label: "Serviços", href: "/servicos" },
  { label: "Competências", href: "/competencias" },
  ...portfolioLinks,
  { label: "Sobre", href: "/sobre" },
  { label: "Blog", href: "/blog" },
  { label: "Contato", href: "#contato" },
];

export const headerContent = {
  skipLink: "Pular para o conteúdo",
  navigationLabel: "Principal",
  openMenu: "Abrir menu",
  closeMenu: "Fechar menu",
};

export const heroContent = {
  name: "Gleydson Santos",
  tagline: "Sistemas, integrações e IA para empresas.",
  contactLink: { id: "hero_contato", label: "Falar sobre um projeto", href: "#contato" },
  servicesLink: { id: "hero_servicos", label: "Conhecer os serviços", href: "/servicos" },
  markLabel:
    "Um traço único em forma de infinito. A volta da esquerda é o produto, a da direita é o código.",
  halves: [
    { title: "Produto", text: "o que construir e por quê" },
    { title: "Código", text: "como construir e manter" },
  ],
};

const serviceHref = (id: string) => `/servicos#${id}`;

// Na mesma ordem de `services`, de onde vêm o nome e a âncora de cada um.
const serviceSignals = [
  {
    signal: "O controle depende de uma planilha que só uma pessoa entende.",
    description:
      "O processo inteiro em um só lugar, com acesso por perfil e histórico do que foi feito.",
  },
  {
    signal: "A mesma informação é digitada em dois lugares.",
    description:
      "ERPs, bancos, pagamentos e parceiros trocando dados, mesmo com fornecedores diferentes.",
  },
  {
    signal: "Os números do mês levam dias para ficar prontos.",
    description:
      "Vendas, finanças e operação em uma só tela, com dados dos sistemas que a empresa já usa.",
  },
  {
    signal: "O time gasta horas lendo, classificando e respondendo.",
    description:
      "Documentos lidos, pedidos classificados e respostas prontas em menos tempo, com o time livre para decidir.",
  },
];

export const serviceSignalsContent = {
  title: "Sinais de que a operação cresceu",
  subtitle: "E o que você precisa fazer para não travar.",
  items: serviceSignals.map((item, index) => ({
    ...item,
    service: services[index].name,
    href: serviceHref(services[index].id),
  })),
  link: { label: "Ver o que cada serviço inclui", href: "/servicos" },
};

export const deliveryPhasesContent = {
  title: "Do problema de negócio à produção",
  subtitle: "Seis fases, cada uma com uma entrega que pode ser conferida.",
  deliveryLabel: "Entrega:",
  phases: [
    {
      name: "Discovery",
      text: "Mapeamento do processo atual, das exceções e das restrições com as áreas envolvidas. Linguagem ubíqua e limites de domínio definidos antes da estimativa.",
      delivery: "Mapa do processo, glossário do domínio e escopo priorizado por produto",
    },
    {
      name: "Especificação",
      text: "Critérios de aceitação em Dado, Quando, Então (ATDD), contratos de API e requisitos não funcionais: volume, latência, segurança e proteção de dados.",
      delivery: "Especificação executável e contratos de API versionados",
    },
    {
      name: "Arquitetura",
      text: "Monólito modular, microsserviços, orientação a eventos ou serverless, com Clean Architecture ou camadas simples. A escolha depende do desafio, do volume e do custo de operação.",
      delivery: "Arquitetura proposta, com a justificativa e as alternativas descartadas",
    },
    {
      name: "Desenvolvimento",
      text: "Incrementos verticais, do banco à interface, com a stack definida na fase anterior. Falhas de integração tratadas desde o primeiro incremento e código sempre revisado, com apoio de IA em todo o fluxo.",
      delivery: "Funcionalidade completa em ambiente de teste a cada incremento",
    },
    {
      name: "Qualidade",
      text: "Testes de unidade, integração e aceitação a cada entrega. Metas de 85% de cobertura e de 75% em mutation testing, com verificação de dependências entre módulos.",
      delivery: "Relatório de testes e de métricas por versão",
    },
    {
      name: "Produção",
      text: "Sistema publicado e em uso pelo time, com apoio nos primeiros dias. É quando o ganho começa a aparecer na rotina.",
      delivery: "Sistema no ar, documentado e pronto para os próximos passos",
    },
  ],
  link: { label: "Ver competências em detalhe", href: "/competencias" },
};

export const projectsContent = {
  title: "Portfólio",
  listLabel: "Projetos",
  scrollableListLabel: "Projetos, role para o lado para ver todos",
  previous: "Projeto anterior",
  next: "Próximo projeto",
  position: (current: number, total: number) => `${current} de ${total}`,
  link: { label: "Ver os projetos em detalhe", href: "/portfolio" },
};

export const portfolioPageContent = {
  title: "Portfólio",
  description: "O problema de partida, o produto construído e o que mudou depois dele.",
  listLabel: "Projetos",
  fields: {
    product: "Produto",
    goal: "Objetivo",
    technologies: "Tecnologias",
    result: "Resultado",
  },
  navigationLabel: "Páginas do portfólio",
  previous: "Página anterior",
  next: "Próxima página",
  page: (number: number) => `Página ${number}`,
  position: (from: number, to: number, total: number) =>
    from === to ? `Projeto ${from} de ${total}` : `Projetos ${from} a ${to} de ${total}`,
};

export const recentArticlesContent = {
  title: "Artigos recentes",
  link: { label: "Ir para o blog", href: "/blog" },
};

export const errorPagesContent = {
  notFound: {
    title: "Página não encontrada",
    description: "O endereço pode ter mudado ou não existir mais.",
  },
  failure: {
    title: "Algo deu errado",
    description: "Tente de novo em alguns instantes.",
    retry: "Tentar de novo",
  },
  links: [
    { label: "Ir para o início", href: "/" },
    { label: "Ir para o blog", href: "/blog" },
  ],
};

export const contactContent = {
  label: "Contato",
  title: "Contato para projetos",
  description:
    "Um processo que toma tempo demais ou uma ideia ainda no começo já são bons motivos para conversar. Algumas linhas bastam.",
  email: "gassantos.dev@gmail.com",
  emailSubject: "Projeto",
  emailEventLabel: "E-mail",
  copyLabel: "Copiar e-mail",
  copied: "E-mail copiado",
  copyFailed: "Não copiou",
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/gassantosdev/" },
    { label: "GitHub", href: "https://github.com/gassantosdev" },
  ],
};

export const blogPageContent = {
  title: "Blog",
  description: "O que muda na tecnologia e o que isso significa para quem constrói sistemas.",
  listLabel: "Artigos",
  searchLabel: "Buscar por título",
  topicsLabel: "Temas",
  allTopics: "Todos",
  nothingFound: "Nenhum artigo com esse título. Tente outra palavra ou escolha “Todos”.",
  empty: "Nenhum artigo publicado ainda.",
};

export const articleSpeechContent = {
  groupLabel: "Controles de leitura em voz alta",
  play: "Ouvir o artigo",
  pause: "Pausar",
  resume: "Continuar",
  stop: "Parar",
  playing: "Lendo artigo.",
  paused: "Leitura pausada.",
  resumed: "Leitura retomada.",
  stopped: "Leitura interrompida.",
  completed: "Leitura concluída.",
  failed: "Não foi possível iniciar a leitura.",
};

export const blogFallbackContent = {
  articleTitle: "Artigo indisponível",
  articleUnavailable: "Não foi possível carregar este artigo agora. Tente novamente em instantes.",
};

export const commentsContent = {
  title: "Comentários",
  formTitle: "Deixe seu comentário",
  unavailable: "Comentários indisponíveis no momento.",
  empty: "Nenhum comentário ainda. Seja o primeiro.",
  nameLabel: "Nome (opcional)",
  namePlaceholder: "Seu nome",
  bodyLabel: "Comentário",
  bodyPlaceholder: "Escreva seu comentário...",
  submit: "Enviar comentário",
  submitting: "Enviando...",
  anonymous: "Anônimo",
  expand: "Expandir comentário",
  collapse: "Recolher comentário",
};

export const footerContent = {
  tagline: "Sistemas, integrações e IA para empresas.",
  markLabel: "Símbolo de Gleydson Santos",
  navigationLabel: "Rodapé",
  services: {
    title: "Serviços",
    links: services.map(({ id, name }) => ({ label: name, href: serviceHref(id) })),
  },
  site: {
    title: "Site",
    links: [
      { label: "Competências", href: "/competencias" },
      ...portfolioLinks,
      { label: "Sobre", href: "/sobre" },
      { label: "Blog", href: "/blog" },
    ],
  },
  recentPostsTitle: "Artigos recentes",
  contactTitle: "Contato",
  legalNotice: "Serviços prestados pela G Santos Soluções Tecnológicas, CNPJ 44.623.610/0001-17.",
  backToTop: "Voltar ao topo",
};
