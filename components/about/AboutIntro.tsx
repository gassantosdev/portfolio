import Image from "next/image";
import { aboutPageContent } from "@/lib/about-content";

export function AboutIntro({ photo }: { photo: string | null }) {
  const { title, opening, paragraphs, photoAlt } = aboutPageContent;

  return (
    <section className="mx-auto flex max-w-[1080px] flex-col gap-12 px-6 pt-20 pb-28 lg:flex-row lg:items-center lg:gap-18">
      {photo && (
        <div className="relative aspect-[4/5] w-full max-w-[420px] overflow-hidden rounded-[28px] lg:flex-[1_1_320px]">
          <Image
            src={photo}
            alt={photoAlt}
            fill
            preload
            sizes="(min-width: 468px) 420px, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="min-w-0 lg:flex-[1.4_1_420px]">
        <h1 className="font-display m-0 text-[clamp(40px,6vw,72px)] leading-[1.06] tracking-[-0.045em]">
          {title}
        </h1>
        <p className="mt-7 text-[22px] leading-normal text-pretty">{opening}</p>
        {paragraphs.map((paragraph) => (
          <p key={paragraph} className="mt-4.5 text-pretty text-text-secondary">
            {paragraph}
          </p>
        ))}
      </div>
    </section>
  );
}
