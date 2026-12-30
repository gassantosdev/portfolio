import { DANGER_BUTTON, PRIMARY_BUTTON, TEXT_LINK } from "@/components/admin/classes";
import { CommentBody } from "@/components/blog/CommentBody";
import { adminContent } from "@/lib/admin-content";
import { formatCommentDate } from "@/lib/comments/display";
import type { Comment, CommentStatus } from "@/lib/comments/types";
import type { PostPath } from "@/lib/sanity/fetch";

type ModerationCommentCardProps = {
  comment: Comment;
  postPath: PostPath;
  tab: CommentStatus;
  disabled: boolean;
  onApprove: () => void;
  onReject: () => void;
  /** O formulário de rejeição, quando aberto. */
  children?: React.ReactNode;
};

export function ModerationCommentCard(props: ModerationCommentCardProps) {
  const { comment, postPath, tab, disabled, onApprove, onReject, children } = props;
  const text = adminContent.moderation;
  const notification = comment.notification_error ? `: ${comment.notification_error}` : "";

  return (
    <li className="rounded-[28px] bg-bg-secondary p-6 wrap-anywhere">
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:gap-8">
        <div className="min-w-0">
          <p className="text-base text-text-secondary">{postPath.title}</p>
          <p className="font-display mt-1 font-semibold tracking-[-0.01em]">
            {comment.author_name?.trim() || text.anonymous}
          </p>
        </div>
        <div className="shrink-0 text-base text-text-secondary sm:text-right">
          <p>{`${text.sentAt} ${formatCommentDate(comment.created_at)}`}</p>
          {comment.approved_at && (
            <p>{`${text.approvedAt} ${formatCommentDate(comment.approved_at)}`}</p>
          )}
          {comment.rejected_at && (
            <p>{`${text.rejectedAt} ${formatCommentDate(comment.rejected_at)}`}</p>
          )}
        </div>
      </div>

      <CommentBody body={comment.body} className="mt-4" />

      {comment.rejection_reason && (
        <p className="mt-3 text-base text-danger">
          {`${text.reasonShown} ${comment.rejection_reason}`}
        </p>
      )}

      {tab === "pending" && !comment.notification_sent_at && (
        <p className="mt-3 text-base text-danger">{`${text.notNotified}${notification}`}</p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {tab !== "approved" && (
          <button type="button" disabled={disabled} onClick={onApprove} className={PRIMARY_BUTTON}>
            {text.approve}
          </button>
        )}
        {tab !== "rejected" && (
          <button type="button" disabled={disabled} onClick={onReject} className={DANGER_BUTTON}>
            {text.reject}
          </button>
        )}
        <a
          href={`/blog/${postPath.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${TEXT_LINK} text-base`}
        >
          {text.viewPost}
        </a>
      </div>

      {children}
    </li>
  );
}
