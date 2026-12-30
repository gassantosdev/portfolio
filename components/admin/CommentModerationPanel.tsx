"use client";

import { useState } from "react";
import { ModerationCommentCard } from "@/components/admin/ModerationCommentCard";
import { ModerationTabs } from "@/components/admin/ModerationTabs";
import { RejectForm } from "@/components/admin/RejectForm";
import { adminContent } from "@/lib/admin-content";
import { resolvePostPath } from "@/lib/comments/display";
import type { Comment, CommentStatus } from "@/lib/comments/types";
import { useModeration } from "@/lib/hooks/useModeration";
import type { PostPath } from "@/lib/sanity/fetch";

type CommentModerationPanelProps = {
  pending: Comment[];
  approved: Comment[];
  rejected: Comment[];
  postPaths: Record<string, PostPath>;
};

export function CommentModerationPanel(props: CommentModerationPanelProps) {
  const { pending, approved, rejected, postPaths } = props;
  const [tab, setTab] = useState<CommentStatus>("pending");
  const moderation = useModeration();
  const { feedback, isPending, rejectingId } = moderation;
  const rows = { pending, approved, rejected }[tab];

  return (
    <div>
      <ModerationTabs
        current={tab}
        totals={{ pending: pending.length, approved: approved.length, rejected: rejected.length }}
        onChange={setTab}
      />

      {/* As regiões existem desde o início para o leitor de tela anunciar a resposta. */}
      <p role="status" className="mt-6 font-semibold text-accent empty:sr-only">
        {feedback?.ok ? feedback.text : ""}
      </p>
      <p role="alert" className="mt-6 font-semibold text-danger empty:sr-only">
        {feedback && !feedback.ok ? feedback.text : ""}
      </p>

      {rows.length === 0 ? (
        <p className="mt-6 text-text-secondary">{adminContent.moderation.empty}</p>
      ) : (
        <ul className="mt-6 flex flex-col gap-4">
          {rows.map((comment) => (
            <ModerationCommentCard
              key={comment.id}
              comment={comment}
              postPath={resolvePostPath(comment, postPaths)}
              tab={tab}
              disabled={isPending}
              onApprove={() => moderation.approve(comment.id)}
              onReject={() => moderation.startRejecting(comment.id)}
            >
              {rejectingId === comment.id && tab !== "rejected" && (
                <RejectForm
                  commentId={comment.id}
                  reason={moderation.reason}
                  disabled={isPending}
                  onReasonChange={moderation.setReason}
                  onConfirm={() => moderation.reject(comment.id)}
                  onCancel={moderation.cancelRejecting}
                />
              )}
            </ModerationCommentCard>
          ))}
        </ul>
      )}
    </div>
  );
}
