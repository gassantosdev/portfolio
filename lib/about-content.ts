// Textos da página /sobre.

export type TimelineEntry = { period: string; title: string; place: string };

const opening =
  "Desenvolvedor de software com mais de 5 anos de experiência, do frontend em React a APIs, dados e arquitetura, com atuação também como líder técnico.";

export const aboutPageContent = {
  title: "Sobre",
  /** A primeira frase da página, usada também nos metadados. */
  opening,
  paragraphs: [
    "Atuação concentrada em backend e perto do produto, em sistemas dos setores financeiro, bancário e imobiliário, do crédito consignado e Pix ao monitoramento de recebíveis. São áreas em que uma regra mal interpretada tem custo direto para quem usa.",
    "A prestação de serviços é feita pela G Santos Soluções Tecnológicas. Convites para integrar times também são bem-vindos.",
  ],
  photoAlt: "Foto de Gleydson Santos",
};

export const principlesContent = {
  id: "principios",
  title: "Princípios de trabalho",
  summary: "Clareza antes de velocidade, e cuidado com o que vai para produção.",
  items: [
    { name: "Dúvidas cedo", text: "Perguntas no início, quando mudar de ideia ainda custa pouco." },
    { name: "Decisões registradas", text: "Motivo, custo e alternativas descartadas ficam por escrito." },
    { name: "Medição", text: "Comparação com o ponto de partida antes de dar uma melhoria por concluída." },
    { name: "Estudo contínuo", text: "Foco atual em engenharia com IA e nuvem com AWS." },
  ],
};

export const experienceContent: { id: string; title: string; entries: TimelineEntry[] } = {
  id: "experiencia",
  title: "Experiência",
  entries: [
    { period: "Desde 08/2026", title: "Backend", place: "Trino Pagamentos" },
    { period: "10/2025 a 02/2026", title: "Full-stack", place: "AutoInsp" },
    { period: "04/2025 a 08/2025", title: "Backend", place: "MB Labs" },
    { period: "06/2022 a 06/2026", title: "Full-stack e Tech Lead", place: "Trinus Co" },
    { period: "08/2021 a 05/2022", title: "React", place: "Confi" },
  ],
};

export const educationContent: { id: string; title: string; entries: TimelineEntry[] } = {
  id: "formacao",
  title: "Formação",
  entries: [
    { period: "2023 a 2025", title: "MBA em Arquitetura FullCycle", place: "Faculdade Full Cycle de Tecnologia" },
    { period: "2021 a 2022", title: "Pós em Engenharia de Software", place: "Estácio" },
    { period: "2014 a 2018", title: "Bacharelado em Sistemas de Informação", place: "CESMAC" },
  ],
};
