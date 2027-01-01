"use client";

import Link from "next/link";
import { captureBlogPostClicked } from "@/lib/analytics/track";
import type { PostListItem } from "@/lib/sanity/types";

/** A data chega formatada do servidor, para o navegador não mudá-la pelo fuso. */
export type BlogListPost = PostListItem & { date: string };

export function BlogPostRow({ post, isRevealable }: { post: BlogListPost; isRevealable: boolean }) {
  return (
    <li data-reveal={isRevealable || undefined} className="flex flex-col border-t border-divider gap-1.5 py-[26px] md:flex-row md:items-baseline md:gap-12">
      <div className="shrink-0 text-text-secondary md:w-[170px]">
        {post.date && (
          <time dateTime={post.publishedAt} className="block">
            {post.date}
          </time>
        )}
        {post.topic && <span className="block">{post.topic}</span>}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="font-display m-0 text-2xl leading-[1.35] tracking-[-0.025em] wrap-anywhere">
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex min-h-11 items-center transition-colors hover:text-accent"
            onClick={() =>
              captureBlogPostClicked({
                postId: post._id,
                postSlug: post.slug,
                postTitle: post.title,
                source: "blog_list_card",
              })
            }
          >
            {post.title}
          </Link>
        </h2>
        {post.excerpt && (
          <p className="mt-2 max-w-[640px] text-pretty wrap-anywhere text-text-secondary">
            {post.excerpt}
          </p>
        )}
      </div>
    </li>
  );
}
