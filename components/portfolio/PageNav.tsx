import { CarouselArrow } from "@/components/home/CarouselArrow";
import { portfolioPageContent } from "@/lib/content";

type PageNavProps = {
  /** Posição dos projetos à mostra, já por extenso. */
  position: string;
  /** Página atual, a partir de zero. */
  current: number;
  total: number;
  onChange: (page: number) => void;
};

export function PageNav({ position, current, total, onChange }: PageNavProps) {
  const { navigationLabel, previous, next, page } = portfolioPageContent;

  return (
    <nav
      aria-label={navigationLabel}
      className="mt-22 flex flex-wrap items-center justify-between gap-x-8 gap-y-5"
    >
      <span aria-live="polite" className="text-text-secondary">
        {position}
      </span>
      <div className="flex flex-wrap items-center gap-3">
        <CarouselArrow
          label={previous}
          direction="previous"
          isDisabled={current === 0}
          onClick={() => onChange(current - 1)}
        />
        {Array.from({ length: total }, (_, index) => (
          <button
            key={index}
            type="button"
            aria-label={page(index + 1)}
            aria-current={index === current ? "page" : undefined}
            onClick={() => onChange(index)}
            className="button-feedback flex size-12 items-center justify-center rounded-full border-0 bg-bg-control p-0 font-semibold text-text-primary aria-[current]:bg-text-primary aria-[current]:text-bg-primary"
          >
            {index + 1}
          </button>
        ))}
        <CarouselArrow
          label={next}
          direction="next"
          isDisabled={current === total - 1}
          onClick={() => onChange(current + 1)}
        />
      </div>
    </nav>
  );
}
