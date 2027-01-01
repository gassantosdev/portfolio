import { PhaseItem } from "@/components/home/PhaseItem";
import { PhaseList } from "@/components/home/PhaseList";
import { SectionLink } from "@/components/home/SectionLink";
import { SectionTitle } from "@/components/home/SectionTitle";
import { deliveryPhasesContent } from "@/lib/content";

export function DeliveryPhases() {
  const { title, subtitle, deliveryLabel, phases, link } = deliveryPhasesContent;

  return (
    <section aria-labelledby="competencias" className="mx-auto max-w-[1080px] px-6 py-32">
      <SectionTitle id="competencias">{title}</SectionTitle>
      <p data-reveal className="mt-4 mb-16 text-[22px] leading-normal text-text-secondary">{subtitle}</p>
      <PhaseList>
        {phases.map((phase, position) => (
          <PhaseItem key={phase.name} {...phase} position={position} deliveryLabel={deliveryLabel} />
        ))}
      </PhaseList>
      <p className="mt-14">
        <SectionLink {...link} />
      </p>
    </section>
  );
}
