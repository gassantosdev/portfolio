import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { SectionViewTracker } from "@/components/analytics/SectionViewTracker";
import { HeroSection } from "@/components/sections/HeroSection";
import { ExpertiseSection } from "@/components/sections/ExpertiseSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";

export default function Home() {
  return (
    <>
      <section id="inicio" className="relative">
        <SectionViewTracker sectionId="inicio" sectionLabel="Início" />
        <HeroSection />
      </section>

      <SectionWrapper id="expertise" analyticsLabel="Expertise">
        <ExpertiseSection />
      </SectionWrapper>

      <SectionWrapper id="experiencia" analyticsLabel="Trajetória">
        <ExperienceSection />
      </SectionWrapper>

      {/* O contato vem do layout; o evento de seção vista continua só no início. */}
      <SectionViewTracker sectionId="contato" sectionLabel="Contato" />
    </>
  );
}
