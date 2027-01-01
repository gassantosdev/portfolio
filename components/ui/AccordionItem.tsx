type AccordionItemProps = {
  /** O mesmo `name` em vários itens faz o navegador fechar os demais ao abrir um. */
  name: string;
  title: string;
  isOpen?: boolean;
  children: React.ReactNode;
};

export function AccordionItem({ name, title, isOpen, children }: AccordionItemProps) {
  return (
    <details data-reveal name={name} open={isOpen} className="details-reveal group border-divider not-first:border-t">
      <summary className="flex min-h-11 list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
        <h3 className="font-display m-0 min-w-0 text-[21px] leading-[1.35] tracking-[-0.02em]">{title}</h3>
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
      {children}
    </details>
  );
}
