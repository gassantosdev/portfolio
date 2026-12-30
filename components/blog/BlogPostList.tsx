"use client";

import { BlogFilters } from "@/components/blog/BlogFilters";
import { BlogPostRow, type BlogListPost } from "@/components/blog/BlogPostRow";
import { blogPageContent } from "@/lib/content";
import { useBlogFilters } from "@/lib/hooks/useBlogFilters";

export function BlogPostList({ posts }: { posts: BlogListPost[] }) {
  const { query, setQuery, topic, setTopic, topics, visiblePosts } = useBlogFilters(posts);

  return (
    <>
      <BlogFilters
        query={query}
        onQueryChange={setQuery}
        topic={topic}
        topics={topics}
        onTopicChange={setTopic}
      />
      <ul className="m-0 list-none p-0">
        {visiblePosts.map((post) => (
          <BlogPostRow key={post._id} post={post} />
        ))}
      </ul>
      {/* A região existe antes da mensagem, para o leitor de tela anunciá-la. */}
      <div role="status">
        {visiblePosts.length === 0 && <p className="mt-6">{blogPageContent.nothingFound}</p>}
      </div>
    </>
  );
}
