import { SplitSection } from "@/components/ui/SplitSection";
import { questionsContent } from "@/lib/services-content";

export function Questions() {
  const { id, title, items } = questionsContent;

  return (
    <SplitSection id={id} title={title}>
      <div className="flex flex-col gap-8">
        {items.map(({ question, answer }) => (
          <div key={question}>
            <h3 className="font-display m-0 text-[21px] leading-[1.35] tracking-[-0.02em]">{question}</h3>
            <p className="mt-1.5 text-pretty text-text-secondary">{answer}</p>
          </div>
        ))}
      </div>
    </SplitSection>
  );
}
