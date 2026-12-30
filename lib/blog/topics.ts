// O valor gravado no Sanity é o próprio nome: renomear um tema deixa os posts antigos sem tema.
export const POST_TOPICS = ["Banco de dados", "Ferramentas", "Web", "IA"] as const;

export type PostTopic = (typeof POST_TOPICS)[number];
