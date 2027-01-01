import Link from "next/link";
import { SectionLink } from "@/components/home/SectionLink";
import { SectionTitle } from "@/components/home/SectionTitle";
import { formatPostDateShort } from "@/lib/blog/format";
import { recentArticlesContent } from "@/lib/content";
import { getRecentPosts } from "@/lib/sanity/recent-posts";

export async function RecentArticles() {
  const posts = await getRecentPosts();
  if (posts.length === 0) return null;

  const { title, link } = recentArticlesContent;

  return (
    <section aria-labelledby="artigos" className="mx-auto max-w-[1080px] px-6 pb-32">
      <SectionTitle id="artigos">{title}</SectionTitle>
      <ul className="m-0 mt-7 list-none p-0">
        {posts.map((post) => (
          <li data-reveal key={post.slug}className="flex flex-col gap-1 py-[18px] md:flex-row md:items-baseline md:gap-12">
            {post.publishedAt && (
              <time dateTime={post.publishedAt} className="shrink-0 text-text-secondary md:w-[150px]">
                {formatPostDateShort(post.publishedAt).toLowerCase()}
              </time>
            )}
            <Link
              href={`/blog/${post.slug}`}
              className="font-display inline-flex min-h-11 min-w-0 items-center text-[21px] leading-[1.4] tracking-[-0.02em] wrap-anywhere transition-colors hover:text-accent"
            >
              {post.title}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-7">
        <SectionLink {...link} />
      </p>
    </section>
  );
}
