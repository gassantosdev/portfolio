import type { Metadata } from "next";
import { PrivacySection } from "@/components/privacy/PrivacySection";
import { privacyContent } from "@/lib/privacy-content";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { seoContent } from "@/lib/seo-content";

export const metadata: Metadata = pageMetadata(
  { title: seoContent.privacyTitle, description: privacyContent.description },
  "/privacidade",
);

export default function PrivacyPage() {
  const { title, description, updatedAt, email, sections } = privacyContent;

  return (
    <div className="mx-auto max-w-[768px] px-6 pt-20 pb-28 wrap-break-word">
      <h1 className="font-display m-0 text-[clamp(40px,6vw,72px)] leading-[1.06] tracking-[-0.045em]">{title}</h1>
      <p className="mt-7 text-[22px] leading-normal text-pretty">{`${description} ${updatedAt}`}</p>
      {sections.map((section) => (
        <PrivacySection key={section.id} {...section} email={email} />
      ))}
    </div>
  );
}
