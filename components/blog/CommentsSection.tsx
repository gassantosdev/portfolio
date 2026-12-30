import { CommentForm } from "@/components/blog/CommentForm";
import { CommentList } from "@/components/blog/CommentList";
import type { PublicComment } from "@/lib/comments/types";
import { commentsContent } from "@/lib/content";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type CommentsSectionProps = {
  postId: string;
  postSlug: string;
  postTitle: string;
  comments: PublicComment[];
};

const HEADING_CLASSES = "font-display mb-6 text-[28px] leading-tight font-semibold tracking-[-0.025em]";

export function CommentsSection({ postId, postSlug, postTitle, comments }: CommentsSectionProps) {
  return (
    <section className="mt-16 border-t border-glass-border pt-12">
      <h2 className={HEADING_CLASSES}>{commentsContent.formTitle}</h2>
      <CommentForm
        postId={postId}
        postSlug={postSlug}
        postTitle={postTitle}
        disabled={!isSupabaseConfigured}
      />

      <h2 className={`${HEADING_CLASSES} mt-14`}>
        {commentsContent.title} ({comments.length})
      </h2>
      <CommentList comments={comments} />
    </section>
  );
}
