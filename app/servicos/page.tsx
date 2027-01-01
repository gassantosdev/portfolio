import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProjectSteps } from "@/components/services/ProjectSteps";
import { Questions } from "@/components/services/Questions";
import { ServiceBlock } from "@/components/services/ServiceBlock";
import { WorkAreas } from "@/components/services/WorkAreas";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { questionsData, servicesData } from "@/lib/seo/structured-data";
import { seoContent } from "@/lib/seo-content";
import { services, servicesPageContent } from "@/lib/services-content";

export const metadata: Metadata = pageMetadata(seoContent.services, "/servicos");

export default function ServicesPage() {
  const { title, description } = servicesPageContent;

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

      {services.map((service) => (
        <ServiceBlock key={service.id} {...service} />
      ))}

      <ProjectSteps />
      <WorkAreas />
      <Questions />
      <JsonLd data={servicesData()} />
      <JsonLd data={questionsData()} />
    </>
  );
}
