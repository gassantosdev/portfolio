import type { Metadata } from "next";
import { BlogNotice } from "@/components/blog/BlogNotice";
import { BlogPostList } from "@/components/blog/BlogPostList";
import { TrackOnce } from "@/components/analytics/TrackOnce";
import { AnalyticsEvents } from "@/lib/analytics/events";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { blogFallbackContent, siteConfig } from "@/lib/content";
import { getAllPostTags, getPostsPage } from "@/lib/sanity/fetch";
import { tryRead } from "@/lib/sanity/try-read";

export const metadata: Metadata = {
  title: "Blog",
  description: "Artigos sobre engenharia de software, arquitetura e desenvolvimento.",
  alternates: { canonical: `${siteConfig.url}/blog` },
};

export default async function BlogPage() {
  const [page, availableTags = []] = await Promise.all([
    tryRead(getPostsPage({ page: 0, title: "", tag: "" }), "posts page"),
    tryRead(getAllPostTags(), "post tags"),
  ]);

  return (
    <div className="min-h-screen px-4 pt-12 pb-28 md:px-8">
      {page && (
        <TrackOnce event={AnalyticsEvents.blogListViewed} properties={{ total_posts: page.total }} />
      )}
      <div className="mx-auto w-full max-w-6xl">
        <SectionHeading
          hudLabel="// BLOG"
          title="Blog"
          subtitle="Reflexões sobre engenharia de software, arquitetura e produto."
          large
          tight
        />

        {!page ? (
          <BlogNotice message={blogFallbackContent.listUnavailable} />
        ) : page.total === 0 ? (
          <BlogNotice message="Nenhum post publicado ainda." />
        ) : (
          <BlogPostList
            initialPosts={page.posts}
            initialHasMore={page.hasMore}
            initialTotal={page.total}
            availableTags={availableTags}
          />
        )}
      </div>
    </div>
  );
}
