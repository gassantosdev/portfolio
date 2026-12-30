import type { Service } from "@/lib/services-content";

export function ServiceBlock({ id, name, summary, details }: Service) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-[1080px] px-6 pb-30">
      <div className="flex flex-col gap-7 lg:flex-row lg:gap-16">
        <div className="min-w-0 lg:flex-[1_1_300px]">
          <h2
            id={id}
            className="font-display m-0 text-[clamp(30px,3.4vw,40px)] leading-[1.15] tracking-[-0.035em] text-balance"
          >
            {name}
          </h2>
        </div>
        <div className="min-w-0 lg:flex-[2_1_520px]">
          <p className="m-0 mb-9 text-[22px] leading-normal text-pretty">{summary}</p>
          <dl className="m-0 flex flex-col gap-3.5">
            {details.map(({ term, text, isHighlighted }) => (
              <div key={term} className="sm:flex sm:gap-8">
                <dt className="font-semibold sm:w-[130px] sm:flex-none">{term}</dt>
                <dd
                  className={`m-0 min-w-0 sm:flex-1 ${isHighlighted ? "text-text-primary" : "text-text-secondary"}`}
                >
                  {text}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
