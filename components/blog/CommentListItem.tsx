"use client";

import { useId, useState } from "react";
import { CommentBody } from "@/components/blog/CommentBody";
import type { PublicComment } from "@/lib/comments/types";
import { commentsContent } from "@/lib/content";

function formatDateTime(date: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(date));
}

function displayName(name: string | null) {
  const trimmed = name?.trim();
  return trimmed ? trimmed : commentsContent.anonymous;
}

export function CommentListItem({ comment }: { comment: PublicComment }) {
  const [collapsed, setCollapsed] = useState(false);
  const panelId = useId();

  return (
    <li className="rounded-[28px] bg-bg-secondary px-6 py-4">
      <button
        type="button"
        onClick={() => setCollapsed((value) => !value)}
        aria-expanded={!collapsed}
        aria-controls={panelId}
        className="flex min-h-12 w-full items-center justify-between gap-3 text-left hover:text-accent button-feedback"
      >
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-display min-w-0 font-semibold tracking-[-0.01em]">
            {displayName(comment.author_name)}
          </span>
          <time dateTime={comment.created_at} className="text-base text-text-secondary">
            {formatDateTime(comment.created_at)}
          </time>
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`h-5 w-5 shrink-0 text-text-secondary transition-transform ${collapsed ? "" : "rotate-180"}`}
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
        <span className="sr-only">
          {collapsed ? commentsContent.expand : commentsContent.collapse}
        </span>
      </button>

      <div id={panelId} hidden={collapsed}>
        {!collapsed && <CommentBody body={comment.body} className="mt-2 mb-2" />}
      </div>
    </li>
  );
}
