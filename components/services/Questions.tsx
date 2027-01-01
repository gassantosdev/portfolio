import { SplitSection } from "@/components/ui/SplitSection";
import { questionsContent } from "@/lib/services-content";

export function Questions() {
  const { id, title, items } = questionsContent;

  return (
    <SplitSection id={id} title={title}>
      <div className="border-y border-divider">
        {items.map(({ question, answer }, index) => (
          // O mesmo `name` em todos faz o navegador fechar os demais ao abrir um.
          <details
            data-reveal
            key={question}
            name={id}
            open={index === 0}
            className="details-reveal group border-divider not-first:border-t"
          >
            <summary className="flex min-h-11 list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
              <h3 className="font-display m-0 min-w-0 text-[21px] leading-[1.35] tracking-[-0.02em]">{question}</h3>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 shrink-0 text-text-secondary transition-transform group-open:rotate-180 motion-reduce:transition-none"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <p className="m-0 pb-6 text-pretty text-text-secondary sm:pr-9">{answer}</p>
          </details>
        ))}
      </div>
    </SplitSection>
  );
}
