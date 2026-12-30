import type { Metadata } from "next";
import { AboutIntro } from "@/components/about/AboutIntro";
import { Principles } from "@/components/about/Principles";
import { Timeline } from "@/components/about/Timeline";
import { JsonLd } from "@/components/seo/JsonLd";
import { aboutPageContent, educationContent, experienceContent } from "@/lib/about-content";
import { findAboutPhoto } from "@/lib/about-photo";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { siteData } from "@/lib/seo/structured-data";
import { seoContent } from "@/lib/seo-content";

export const metadata: Metadata = pageMetadata({ title: seoContent.aboutTitle, description: aboutPageContent.opening }, "/sobre");

export default function AboutPage() {
  return (
    <>
      <AboutIntro photo={findAboutPhoto()} />
      <Principles />
      <Timeline {...experienceContent} />
      <Timeline {...educationContent} />
      <JsonLd data={siteData()} />
    </>
  );
}
