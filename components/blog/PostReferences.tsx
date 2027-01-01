"use client";

import { useId, useState } from "react";
import { ReferenceItem } from "@/components/blog/ReferenceItem";
import { captureButtonClick } from "@/lib/analytics/track";
import type { PostReference } from "@/lib/sanity/types";

export function PostReferences({ references }: { references: PostReference[] }) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const headingId = useId();

  if (!references.length) return null;

  const toggle = () => {
    captureButtonClick({
      buttonId: "post_references_toggle",
      buttonLabel: expanded ? "Recolher referências" : "Expandir referências",
      location: "blog_post",
    });
    setExpanded(!expanded);
  };

  return (
    <section className="mt-12" aria-labelledby={headingId}>
      <button
        type="button"
        id={headingId}
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={toggle}
        className="button-feedback flex min-h-12 w-full items-center justify-between gap-3 text-left font-semibold hover:text-accent"
      >
        <span>Referências, fontes e estudos ({references.length})</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`h-5 w-5 shrink-0 text-text-secondary transition-transform ${expanded ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <div id={panelId} role="region" aria-labelledby={headingId} hidden={!expanded}>
        {expanded && (
          <ol className="mt-3 list-none">
            {references.map((reference) => (
              <ReferenceItem key={reference._key} reference={reference} />
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
