type SplitSectionProps = {
  id: string;
  title: string;
  summary?: string;
  children: React.ReactNode;
};

/** Seção com o título à esquerda e o conteúdo à direita nas telas grandes. */
export function SplitSection({ id, title, summary, children }: SplitSectionProps) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-[1080px] px-6 pb-30">
      <div className="flex flex-col gap-7 lg:flex-row lg:gap-16">
        <div className="min-w-0 lg:flex-[1_1_300px]">
          <h2
            data-reveal
            id={id}
            className="font-display m-0 text-[clamp(30px,3.4vw,40px)] leading-[1.15] tracking-[-0.035em] text-balance"
          >
            {title}
          </h2>
        </div>
        <div className="min-w-0 lg:flex-[2_1_520px]">
          {summary && <p data-reveal className="m-0 mb-9 text-[22px] leading-normal text-pretty">{summary}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
