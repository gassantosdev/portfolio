import { DetailList } from "@/components/ui/DetailList";
import { SplitSection } from "@/components/ui/SplitSection";
import type { SkillArea } from "@/lib/skills-content";

export function SkillAreaBlock({ id, name, summary, items, details }: SkillArea) {
  return (
    <SplitSection id={id} title={name} summary={summary}>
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
      {details.length > 0 && (
        <div className="mt-10">
          <DetailList details={details} />
        </div>
      )}
    </SplitSection>
  );
}
