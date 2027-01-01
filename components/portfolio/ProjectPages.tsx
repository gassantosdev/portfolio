"use client";

import { Children, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { PageNav } from "@/components/portfolio/PageNav";
import { portfolioPageContent } from "@/lib/content";

const PAGE_SIZE = 5;

/** Cada filho é um projeto. Todos vão no HTML; só os da página atual aparecem. */
export function ProjectPages({ children }: { children: ReactNode }) {
  const [page, setPage] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const entries = Children.toArray(children);
  const total = entries.length;
  const pages = Math.ceil(total / PAGE_SIZE);
  const start = page * PAGE_SIZE;
  const end = Math.min(total, start + PAGE_SIZE);

  function goTo(target: number) {
    if (target < 0 || target >= pages || target === page) return;

    // A lista precisa estar trocada antes da rolagem.
    flushSync(() => setPage(target));
    const isMotionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    listRef.current?.scrollIntoView({ block: "start", behavior: isMotionReduced ? "auto" : "smooth" });
  }

  return (
    <>
      <ul
        ref={listRef}
        aria-label={portfolioPageContent.listLabel}
        className="m-0 flex scroll-mt-8 list-none flex-col gap-22 p-0"
      >
        {entries.map((entry, index) => (
          <li data-reveal key={index}hidden={index < start || index >= end}>
            {entry}
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <PageNav
          position={portfolioPageContent.position(start + 1, end, total)}
          current={page}
          total={pages}
          onChange={goTo}
        />
      )}
    </>
  );
}
