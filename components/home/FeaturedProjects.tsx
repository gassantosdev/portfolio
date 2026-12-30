import { ProjectCard } from "@/components/home/ProjectCard";
import { ProjectsCarousel } from "@/components/home/ProjectsCarousel";
import { SectionLink } from "@/components/home/SectionLink";
import { SectionTitle } from "@/components/home/SectionTitle";
import { projectsContent } from "@/lib/content";
import type { Project } from "@/lib/projects";

type FeaturedProjectsProps = {
  projects: Project[];
};

export function FeaturedProjects({ projects }: FeaturedProjectsProps) {
  const featured = projects.slice(0, 3);
  if (featured.length === 0) return null;

  const { title, link } = projectsContent;

  return (
    <section aria-labelledby="portfolio" className="mx-auto max-w-[1080px] px-6 pb-32">
      <ProjectsCarousel
        heading={<SectionTitle id="portfolio">{title}</SectionTitle>}
        total={featured.length}
      >
        {featured.map((project) => (
          <ProjectCard key={project.name} project={project} isAlone={featured.length === 1} />
        ))}
      </ProjectsCarousel>
      <p className="mt-10">
        <SectionLink {...link} />
      </p>
    </section>
  );
}
