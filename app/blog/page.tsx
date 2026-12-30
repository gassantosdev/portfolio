import type { Metadata } from "next";
import { BlogPostList } from "@/components/blog/BlogPostList";
import { TrackOnce } from "@/components/analytics/TrackOnce";
import { AnalyticsEvents } from "@/lib/analytics/events";
import { formatPostDateShort } from "@/lib/blog/format";
import { blogPageContent } from "@/lib/content";
import { getPostList } from "@/lib/sanity/fetch";
import { tryRead } from "@/lib/sanity/try-read";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { seoContent } from "@/lib/seo-content";

export const metadata: Metadata = pageMetadata(seoContent.blog, "/blog");

export default async function BlogPage() {
  const posts = await tryRead(getPostList(), "post list");
  const rows = (posts ?? []).map((post) => ({
    ...post,
    date: post.publishedAt ? formatPostDateShort(post.publishedAt).toLowerCase() : "",
  }));
  const { title, description, listLabel, empty } = blogPageContent;

  return (
    <div className="mx-auto max-w-[1080px] px-6 pt-20 pb-30">
      {posts && (
        <TrackOnce event={AnalyticsEvents.blogListViewed} properties={{ total_posts: posts.length }} />
      )}
      <h1 className="font-display m-0 text-[clamp(40px,6vw,72px)] leading-[1.06] tracking-[-0.045em]">
        {title}
      </h1>
      <p className="mt-5 mb-22 max-w-[620px] text-[clamp(20px,2vw,24px)] leading-normal text-pretty text-text-secondary">
        {description}
      </p>
      <section aria-label={listLabel}>
        {rows.length > 0 ? <BlogPostList posts={rows} /> : <p>{empty}</p>}
      </section>
    </div>
  );
}
