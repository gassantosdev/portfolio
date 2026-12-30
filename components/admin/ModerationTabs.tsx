import { adminContent } from "@/lib/admin-content";
import type { CommentStatus } from "@/lib/comments/types";

type ModerationTabsProps = {
  current: CommentStatus;
  totals: Record<CommentStatus, number>;
  onChange: (status: CommentStatus) => void;
};

const STATUSES: CommentStatus[] = ["pending", "approved", "rejected"];

export function ModerationTabs({ current, totals, onChange }: ModerationTabsProps) {
  const { tabs, tabsLabel } = adminContent.moderation;

  return (
    <div role="group" aria-label={tabsLabel} className="flex flex-wrap gap-2">
      {STATUSES.map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={status === current}
          onClick={() => onChange(status)}
          className="min-h-11 rounded-full bg-bg-control px-5 text-base font-semibold text-text-primary aria-pressed:bg-text-primary aria-pressed:text-bg-primary"
        >
          {`${tabs[status]} (${totals[status]})`}
        </button>
      ))}
    </div>
  );
}
