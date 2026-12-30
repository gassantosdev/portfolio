import type { Comment } from "@/lib/comments/types";
import type { PostPath } from "@/lib/sanity/fetch";

export function formatCommentDate(date: string | null) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(date));
}

/** O endereço atual do post; sem ele, o que foi gravado com o comentário. */
export function resolvePostPath(comment: Comment, postPaths: Record<string, PostPath>): PostPath {
  if (comment.post_id && postPaths[comment.post_id]) {
    return postPaths[comment.post_id];
  }

  return {
    slug: comment.post_slug,
    title: comment.post_title ?? comment.post_slug,
  };
}
