import type { Metadata } from "next";
import { SectionViewTracker } from "@/components/analytics/SectionViewTracker";
import { DeliveryPhases } from "@/components/home/DeliveryPhases";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { HomeHero } from "@/components/home/HomeHero";
import { RecentArticles } from "@/components/home/RecentArticles";
import { ServiceSignals } from "@/components/home/ServiceSignals";
import { JsonLd } from "@/components/seo/JsonLd";
import { projects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { siteData } from "@/lib/seo/structured-data";
import { seoContent } from "@/lib/seo-content";

export const metadata: Metadata = pageMetadata(seoContent.home, "");

export default function Home() {
  return (
    <>
      <section id="inicio" className="relative">
        <SectionViewTracker sectionId="inicio" sectionLabel="Início" />
        <HomeHero />
      </section>

      <ServiceSignals />
      <DeliveryPhases />
      <FeaturedProjects projects={projects} />
      <RecentArticles />

      {/* O contato vem do layout; o evento de seção vista continua só no início. */}
      <SectionViewTracker sectionId="contato" sectionLabel="Contato" />
      <JsonLd data={siteData()} />
    </>
  );
}
