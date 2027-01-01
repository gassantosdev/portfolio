"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A margem de cima conta como visível o que já saiu pelo topo; a de baixo corta no meio da tela. */
const ABOVE_MIDDLE = "1000000px 0px -50% 0px";

/**
 * Lista das fases: marca em `data-step` a atual, a última cujo círculo passou do meio da
 * tela. Sem JavaScript ou sem `IntersectionObserver`, nada é marcado.
 */
export function PhaseList({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !("IntersectionObserver" in window)) return;

    const items = Array.from(list.children) as HTMLElement[];
    const dots = Array.from(list.querySelectorAll("[data-phase-dot]"));
    const passed = new Set<Element>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          // Metade do círculo acima do corte: o centro passou do meio.
          if (intersectionRatio >= 0.5) passed.add(target);
          else passed.delete(target);
        }

        const current = Math.max(0, dots.findLastIndex((dot) => passed.has(dot)));
        items.forEach((item, position) => {
          item.dataset.step = position < current ? "done" : position > current ? "ahead" : "current";
        });
      },
      { rootMargin: ABOVE_MIDDLE, threshold: 0.5 },
    );

    for (const dot of dots) observer.observe(dot);

    return () => observer.disconnect();
  }, []);

  return (
    <ol ref={listRef} className="m-0 list-none p-0">
      {children}
    </ol>
  );
}
