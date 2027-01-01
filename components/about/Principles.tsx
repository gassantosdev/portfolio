import { SplitSection } from "@/components/ui/SplitSection";
import { principlesContent } from "@/lib/about-content";

export function Principles() {
  const { id, title, summary, items } = principlesContent;

  return (
    <SplitSection id={id} title={title} summary={summary}>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-10 gap-y-8">
        {items.map((item) => (
          <div data-reveal key={item.name}className="min-w-0">
            <h3 className="font-display m-0 text-[21px] leading-[1.35] tracking-[-0.02em]">
              {item.name}
            </h3>
            <p className="mt-1.5 text-pretty text-text-secondary">{item.text}</p>
          </div>
        ))}
      </div>
    </SplitSection>
  );
}
