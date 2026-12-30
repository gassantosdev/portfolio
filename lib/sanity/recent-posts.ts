import { getSanityClient } from "./client";
import type { PostPath } from "./fetch";
import { recentPostsQuery } from "./queries";

// Refaz a leitura de hora em hora: uma falha no build não deixa o rodapé sem o bloco para sempre.
const REVALIDATE_SECONDS = 3_600;

export type RecentPost = PostPath & { publishedAt?: string | null };

/** Os três posts mais novos. Nunca falha: o rodapé está em todas as páginas. */
export async function getRecentPosts(): Promise<RecentPost[]> {
  const sanity = getSanityClient();
  if (!sanity) return [];

  try {
    const posts = await sanity.fetch<RecentPost[] | null>(
      recentPostsQuery,
      {},
      { next: { tags: ["posts"], revalidate: REVALIDATE_SECONDS } },
    );

    return (posts ?? []).filter((post) => post.slug && post.title);
  } catch {
    console.error("recent posts read failed");
    return [];
  }
}
