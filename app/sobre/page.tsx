import type { Metadata } from "next";
import { AboutIntro } from "@/components/about/AboutIntro";
import { Principles } from "@/components/about/Principles";
import { Timeline } from "@/components/about/Timeline";
import { aboutPageContent, educationContent, experienceContent } from "@/lib/about-content";
import { findAboutPhoto } from "@/lib/about-photo";
import { siteConfig } from "@/lib/content";

export const metadata: Metadata = {
  title: aboutPageContent.title,
  description: aboutPageContent.opening,
  alternates: { canonical: `${siteConfig.url}/sobre` },
};

export default function AboutPage() {
  return (
    <>
      <AboutIntro photo={findAboutPhoto()} />
      <Principles />
      <Timeline {...experienceContent} />
      <Timeline {...educationContent} />
    </>
  );
}
