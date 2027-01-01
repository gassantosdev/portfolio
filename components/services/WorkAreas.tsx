import { AccordionItem } from "@/components/ui/AccordionItem";
import { DetailList } from "@/components/ui/DetailList";
import { SplitSection } from "@/components/ui/SplitSection";
import { workContent } from "@/lib/services-content";

export function WorkAreas() {
  const { id, title, areas } = workContent;

  return (
    <SplitSection id={id} title={title}>
      <div className="border-y border-divider">
        {areas.map((area) => (
          <AccordionItem key={area.id} name={id} title={area.name}>
            <div className="pb-8">
              <p className="m-0 mb-7 text-pretty">{area.summary}</p>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-10 gap-y-6">
                {area.items.map((item) => (
                  <div key={item.name} className="min-w-0">
                    <h4 className="m-0 text-lg font-semibold">{item.name}</h4>
                    <p className="mt-1 text-pretty text-text-secondary">{item.text}</p>
                  </div>
                ))}
              </div>
              {area.details.length > 0 && (
                <div className="mt-7">
                  <DetailList details={area.details} hasReveal={false} />
                </div>
              )}
            </div>
          </AccordionItem>
        ))}
      </div>
    </SplitSection>
  );
}
