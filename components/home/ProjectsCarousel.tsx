"use client";

import type { ReactNode } from "react";
import { CarouselArrow } from "@/components/home/CarouselArrow";
import { projectsContent } from "@/lib/content";
import { useCarousel } from "@/lib/hooks/useCarousel";

type ProjectsCarouselProps = {
  heading: ReactNode;
  total: number;
  /** Um <li> por projeto. */
  children: ReactNode;
};

export function ProjectsCarousel({ heading, total, children }: ProjectsCarouselProps) {
  const { trackRef, index, handleScroll, move } = useCarousel(total);
  const { listLabel, scrollableListLabel, previous, next, position } = projectsContent;
  const isScrollable = total > 1;

  return (
    <>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        {heading}
        {isScrollable && (
          <div className="flex items-center gap-3">
            <span aria-live="polite" className="mr-2 text-text-secondary">
              {position(index + 1, total)}
            </span>
            <CarouselArrow
              label={previous}
              direction="previous"
              isDisabled={index === 0}
              onClick={() => move(-1)}
            />
            <CarouselArrow
              label={next}
              direction="next"
              isDisabled={index === total - 1}
              onClick={() => move(1)}
            />
          </div>
        )}
      </div>
      <ul
        ref={trackRef}
        onScroll={handleScroll}
        tabIndex={isScrollable ? 0 : undefined}
        aria-label={isScrollable ? scrollableListLabel : listLabel}
        className="relative m-0 flex list-none snap-x snap-mandatory gap-6 overflow-x-auto p-0 [scrollbar-width:none] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        {children}
      </ul>
    </>
  );
}
