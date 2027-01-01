import Image from "next/image";
import type { Project } from "@/lib/projects";

type ProjectCardProps = {
  project: Project;
  /** Sem outro cartão para espiar ao lado, este ocupa a faixa toda. */
  isAlone: boolean;
};

export function ProjectCard({ project, isAlone }: ProjectCardProps) {
  const { name, product, technologies, image } = project;

  return (
    <li data-reveal className={`min-w-0 shrink-0 snap-start ${isAlone ? "basis-full" : "basis-[86%]"}`}>
      <div className="relative aspect-video w-full overflow-hidden rounded-[28px] bg-bg-secondary">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 1080px) 1032px, 100vw"
          className="object-contain"
        />
      </div>
      <h3 className="font-display mt-7 mb-0 text-[28px] leading-[1.2] tracking-[-0.03em] wrap-anywhere">
        {name}
      </h3>
      <p className="mt-2 mb-0 text-pretty">{product}</p>
      <p className="mt-1 mb-0 text-text-secondary">{technologies.join(", ")}</p>
    </li>
  );
}
