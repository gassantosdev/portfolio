export const siteConfig = {
  name: "Gleydson Santos",
  title: "Engenheiro de software",
  description:
    "Engenheiro de Software Backend e Fullstack com Node.js, NestJS e TypeScript — arquitetura limpa, testes e entrega com impacto mensurável.",
  url: "https://gsantos.dev.br",
  locale: "pt_BR",
  status: "DISPONÍVEL",
};

export type NavItem = { label: string; href: string };

// Portfólio entra depois de Competências quando houver projetos reais.
export const navigation: NavItem[] = [
  { label: "Serviços", href: "/servicos" },
  { label: "Competências", href: "/competencias" },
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

export const experienceContent = {
  hudLabel: "// TRAJETÓRIA",
  title: "Trajetória",
  subtitle: "Experiência profissional e formação acadêmica.",
  jobs: [
    {
      company: "Trinus Co",
      period: "07/2022 — 06/2026",
      roles: [
        {
          title: "Desenvolvedor Full-stack",
          impacts: [
            "Reduzi o tempo de resposta de APIs de ~4s para <400ms com otimizações de arquitetura e banco de dados.",
            "Elevei a cobertura de testes de 0 para ~90%, garantindo estabilidade em entregas de produção.",
            "Integração de sistemas internos com ERPs de mercado no setor financeiro e imobiliário.",
          ],
        },
        {
          title: "Tech Lead",
          impacts: [
            "Liderança de squad de 4 desenvolvedores na automatização de monitoramento de recebíveis.",
            "Redução de ~60% no tempo de configuração por operação com padronização e automação de fluxos.",
            "Discovery e validação técnica com o time de produto.",
          ],
        },
      ],
    },
    {
      company: "AutoInsp",
      period: "10/2025 — 02/2026",
      roles: [
        {
          title: "Desenvolvedor Full-stack",
          impacts: [
            "Comunicação com o time de produto e operações no levantamento de requisitos para novas features.",
            "Refinamento e desenvolvimento de tarefas backend e frontend com Next.js, Node.js e arquitetura event-driven.",
            "Integrações resilientes com webhooks + IA para padronizar contratos instáveis de parceiros externos.",
          ],
        },
      ],
    },
    {
      company: "MB Labs",
      period: "04/2025 — 08/2025",
      roles: [
        {
          title: "Desenvolvedor Backend",
          impacts: [
            "Aplicação prática de AWS (SQS, S3, EC2, CodeBuild) em produto bancário real.",
            "Desenvolvimento backend com Node.js, inversão de dependências e Docker.",
            "Integração com serviços de core na construção de apps bancários.",
          ],
        },
      ],
    },
    {
      company: "Confi",
      period: "08/2021 — 05/2022",
      roles: [
        {
          title: "Desenvolvedor ReactJS",
          impacts: [
            "Plataformas web com React, Next.js, Prismic CMS e Sentry.",
            "Testes unitários e estilização com Styled-components.",
          ],
        },
      ],
    },
  ],
  education: [
    {
      institution: "Faculdade Brasília",
      period: "2023 — 2025",
      degree: "MBA — Arquitetura FullCycle",
    },
    {
      institution: "Estácio",
      period: "2021 — 2022",
      degree: "Pós-graduação — Engenharia de Software",
    },
    {
      institution: "CESMAC",
      period: "2014 — 2017",
      degree: "Graduação — Gestão de Sistemas de Informação",
    },
  ],
};

export const expertiseContent = {
  hudLabel: "// EXPERTISE",
  title: "Expertise Técnica",
  subtitle: "Stack, práticas e IA aplicada no ciclo de desenvolvimento.",
  categories: [
    {
      label: "Frontend",
      skills: ["React", "Next.js", "TypeScript"],
    },
    {
      label: "Backend",
      skills: ["Node.js", "NestJS", "Express", "Docker", "PrismaORM", "TypeORM", "Drizzle"],
    },
    {
      label: "Dados",
      skills: ["PostgreSQL", "SQL Server", "MongoDB"],
    },
    {
      label: "Engenharia",
      skills: ["SOLID", "Clean Code", "Testes", "Arquitetura", "Scrum"],
    },
    {
      label: "Inteligência Artificial",
      context:
        "Uso IA generativa como multiplicador no dia a dia — do planejamento ao código, revisão e entrega, com Cursor e Claude no fluxo de trabalho.",
      skills: ["Cursor", "Claude", "LLMs", "Integração via API", "Automação de fluxos"],
      highlight: true,
    },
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

export const blogFallbackContent = {
  listUnavailable: "Não foi possível carregar os artigos agora. Tente novamente em instantes.",
  articleTitle: "Artigo indisponível",
  articleUnavailable: "Não foi possível carregar este artigo agora. Tente novamente em instantes.",
};

export const footerContent = {
  tagline: "Sistemas, integrações e IA para empresas.",
  markLabel: "Símbolo de Gleydson Santos",
  navigationLabel: "Rodapé",
  services: {
    title: "Serviços",
    links: ["Sistemas sob medida", "Integrações", "Painéis de gestão", "IA aplicada"].map(
      (label) => ({ label, href: "/servicos" }),
    ),
  },
  site: {
    title: "Site",
    // Portfólio entra depois de Competências quando houver projetos reais.
    links: [
      { label: "Competências", href: "/competencias" },
      { label: "Sobre", href: "/sobre" },
      { label: "Blog", href: "/blog" },
    ],
  },
  recentPostsTitle: "Artigos recentes",
  contactTitle: "Contato",
  legalNotice: "Serviços prestados pela G Santos Tech.",
  backToTop: "Voltar ao topo",
};
