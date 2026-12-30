import Image from "next/image";
import { portfolioPageContent } from "@/lib/content";
import type { Project } from "@/lib/projects";

/** A imagem e o texto de um projeto: empilhados no celular, lado a lado na tela larga. */
export function ProjectEntry({ project }: { project: Project }) {
  const { fields } = portfolioPageContent;
  const { name, product, goal, technologies, result, image } = project;
  const details = [
    { term: fields.product, value: product },
    { term: fields.goal, value: goal },
    { term: fields.technologies, value: technologies.join(", ") },
    { term: fields.result, value: result },
  ];

  return (
    <article className="flex flex-col gap-7 lg:flex-row lg:items-center lg:gap-14">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[28px] bg-bg-secondary lg:min-w-0 lg:flex-1">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 1080px) 488px, (min-width: 1024px) 50vw, 100vw"
          className="object-contain"
        />
      </div>
      <div className="min-w-0 wrap-anywhere lg:flex-1">
        <h2 className="font-display m-0 text-[32px] leading-[1.2] tracking-[-0.03em] text-balance">
          {name}
        </h2>
        <dl className="mt-5 mb-0 flex flex-col gap-3.5">
          {details.map(({ term, value }) => (
            <div key={term} className="flex flex-col sm:flex-row sm:gap-6">
              <dt className="font-semibold sm:w-[110px] sm:shrink-0">{term}</dt>
              <dd className="m-0 min-w-0 text-pretty text-text-secondary sm:flex-1">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
