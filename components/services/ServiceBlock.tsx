import { DetailList } from "@/components/ui/DetailList";
import { SplitSection } from "@/components/ui/SplitSection";
import type { Service } from "@/lib/services-content";

export function ServiceBlock({ id, name, summary, details }: Service) {
  return (
    <SplitSection id={id} title={name} summary={summary}>
      <DetailList details={details} />
    </SplitSection>
  );
}
