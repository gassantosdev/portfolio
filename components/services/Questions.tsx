import { AccordionItem } from "@/components/ui/AccordionItem";
import { SplitSection } from "@/components/ui/SplitSection";
import { questionsContent } from "@/lib/services-content";

export function Questions() {
  const { id, title, items } = questionsContent;

  return (
    <SplitSection id={id} title={title}>
      <div className="border-y border-divider">
        {items.map(({ question, answer }, index) => (
          <AccordionItem key={question} name={id} title={question} isOpen={index === 0}>
            <p className="m-0 pb-6 text-pretty text-text-secondary sm:pr-9">{answer}</p>
          </AccordionItem>
        ))}
      </div>
    </SplitSection>
  );
}
