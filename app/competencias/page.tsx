import type { Metadata } from "next";
import { SkillAreaBlock } from "@/components/skills/SkillAreaBlock";
import { siteConfig } from "@/lib/content";
import { skillAreas, skillsPageContent } from "@/lib/skills-content";

export const metadata: Metadata = {
  title: skillsPageContent.title,
  description: skillsPageContent.description,
  alternates: { canonical: `${siteConfig.url}/competencias` },
};

export default function SkillsPage() {
  const { title, description } = skillsPageContent;

  return (
    <>
      <div className="mx-auto max-w-[1080px] px-6 pt-20 pb-22">
        <h1 className="font-display m-0 text-[clamp(40px,6vw,72px)] leading-[1.06] tracking-[-0.045em]">
          {title}
        </h1>
        <p className="mt-5 max-w-[680px] text-[clamp(20px,2vw,24px)] leading-normal text-pretty text-text-secondary">
          {description}
        </p>
      </div>

      {skillAreas.map((area) => (
        <SkillAreaBlock key={area.id} {...area} />
      ))}
    </>
  );
}
