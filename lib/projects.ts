export type Project = {
  name: string;
  /** O que é o produto e o que ele resolve. */
  product: string;
  goal: string;
  technologies: string[];
  result: string;
  image: { src: string; alt: string };
};

/** Só entram projetos reais: com a lista vazia, o site não mostra a faixa. */
export const projects: Project[] = [];
