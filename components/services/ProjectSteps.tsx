import { SectionTitle } from "@/components/home/SectionTitle";
import { projectStepsContent } from "@/lib/services-content";

export function ProjectSteps() {
  const { id, title, steps } = projectStepsContent;

  return (
    <section aria-labelledby={id} className="mb-30 bg-bg-secondary">
      <div className="mx-auto max-w-[1080px] px-6 py-26">
        <div className="mb-12">
          <SectionTitle id={id}>{title}</SectionTitle>
        </div>
        <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-x-10 gap-y-8 p-0">
          {steps.map((step) => (
            <li data-reveal key={step.name}className="min-w-0">
              <h3 className="font-display m-0 text-[21px] leading-[1.35] tracking-[-0.02em]">
                {step.name}
              </h3>
              <p className="mt-1.5 text-pretty text-text-secondary">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
