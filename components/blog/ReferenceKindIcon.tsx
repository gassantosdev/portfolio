import type { ReactNode } from "react";
import { REFERENCE_KIND_LABELS } from "@/lib/blog/references";
import type { PostReferenceKind } from "@/lib/sanity/types";

const PATHS: Record<PostReferenceKind, ReactNode> = {
  article: (
    <>
      <path d="M6 4h9l3 3v13H6V4z" />
      <path d="M15 4v4h4M8 12h8M8 16h8" />
    </>
  ),
  book: (
    <>
      <path d="M5 4h8a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3V4z" />
      <path d="M19 7h-6a3 3 0 0 0-3 3v13h9V7z" />
    </>
  ),
  study: (
    <>
      <path d="M12 3l8 4v6c0 4-3.5 7-8 8-4.5-1-8-4-8-8V7l8-4z" />
      <path d="M9 12h6M12 9v6" />
    </>
  ),
  video: (
    <>
      <rect x="3" y="6" width="14" height="12" rx="2" />
      <path d="M17 10l4-2v8l-4-2" />
    </>
  ),
  documentation: (
    <>
      <path d="M8 6h8M8 10h8M8 14h5" />
      <path d="M6 4h9l3 3v13H6V4z" />
    </>
  ),
  publication: (
    <>
      <path d="M4 6h16M4 10h16M4 14h10" />
      <path d="M4 4h16v16H4V4z" />
    </>
  ),
  course: (
    <>
      <path d="M12 3L2 8l10 5 10-5-10-5z" />
      <path d="M6 11v4c0 2.5 2.7 4 6 4s6-1.5 6-4v-4" />
    </>
  ),
  tool: (
    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.1 2.1-3.3-3.3 2.1-2.1z" />
  ),
  other: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v5M12 16h.01" />
    </>
  ),
};

export function ReferenceKindIcon({ kind = "other" }: { kind?: PostReferenceKind }) {
  const label = REFERENCE_KIND_LABELS[kind];

  return (
    <span title={label} className="inline-flex h-11 items-center">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5 shrink-0 text-accent"
        aria-hidden="true"
      >
        {PATHS[kind]}
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
