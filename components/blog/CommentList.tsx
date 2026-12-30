import { CommentListItem } from "@/components/blog/CommentListItem";
import type { PublicComment } from "@/lib/comments/types";
import { commentsContent } from "@/lib/content";

type CommentListProps = {
  comments: PublicComment[];
};

export function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return <p className="text-text-secondary">{commentsContent.empty}</p>;
  }

  return (
    <ul className="flex flex-col gap-4">
      {comments.map((comment) => (
        <CommentListItem key={comment.id} comment={comment} />
      ))}
    </ul>
  );
}
