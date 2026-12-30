import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectEntry } from "@/components/portfolio/ProjectEntry";
import { ProjectPages } from "@/components/portfolio/ProjectPages";
import { portfolioPageContent, siteConfig } from "@/lib/content";
import { projects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo/page-metadata";

export function generateMetadata(): Metadata {
  // A página que responde 404 não anuncia título nem canônico.
  if (projects.length === 0) return {};

  const { title, description } = portfolioPageContent;
  return pageMetadata({ title: `${title} | ${siteConfig.name}`, description }, "/portfolio");
}

export default function PortfolioPage() {
  if (projects.length === 0) notFound();

  const { title, description } = portfolioPageContent;

  return (
    <div className="mx-auto max-w-[1080px] px-6 pt-20 pb-32">
      <h1 className="font-display m-0 text-[clamp(40px,6vw,72px)] leading-[1.06] tracking-[-0.045em]">
        {title}
      </h1>
      <p className="mt-5 mb-18 max-w-[640px] text-[clamp(20px,2vw,24px)] leading-normal text-pretty text-text-secondary">
        {description}
      </p>
      <ProjectPages>
        {projects.map((project) => (
          <ProjectEntry key={project.name} project={project} />
        ))}
      </ProjectPages>
    </div>
  );
}
