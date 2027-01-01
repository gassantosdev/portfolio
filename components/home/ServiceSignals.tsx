import Link from "next/link";
import { SectionLink }from "@/components/home/SectionLink";
import { SectionTitle } from "@/components/home/SectionTitle";
import { serviceSignalsContent } from "@/lib/content";

export function ServiceSignals() {
  const { title, subtitle, items, link } = serviceSignalsContent;

  return (
    <section aria-labelledby="servicos" className="bg-bg-secondary">
      <div className="mx-auto max-w-[1080px] px-6 py-26">
        <SectionTitle id="servicos">{title}</SectionTitle>
        <p data-reveal className="mt-4 mb-15 text-[22px] leading-normal text-text-secondary">{subtitle}</p>
        <ul className="m-0 flex list-none flex-col gap-12 p-0">
          {items.map((item) => (
            <li data-reveal key={item.service} className="grid gap-2.5 lg:grid-cols-2 lg:items-baseline lg:gap-16">
              <p className="font-display m-0 text-[26px] leading-[1.3] tracking-[-0.025em] text-balance">
                {item.signal}
              </p>
              <div>
                <h3 className="m-0 text-lg font-semibold text-accent">
                  {/* A margem negativa dá os 44 px de alvo sem afastar o texto. */}
                  <Link href={item.href} className="-my-2 inline-block py-2">
                    <span className="link-redraw">{item.service}</span>
                  </Link>
                </h3>
                <p className="mt-1 text-pretty text-text-secondary">{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-14">
          <SectionLink {...link} />
        </p>
      </div>
    </section>
  );
}
