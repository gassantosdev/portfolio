import { updatePostMeta } from "@/lib/comments/repository";
import { isDatabaseConfigured } from "@/lib/db/client";
import { tryQuery } from "@/lib/db/try-query";

export async function syncCommentsPostMeta(postId: string, slug: string, title?: string): Promise<void> {
  if (!isDatabaseConfigured) return;

  await tryQuery("comments post sync", () => updatePostMeta(postId, slug, title?.trim() || null));
}
