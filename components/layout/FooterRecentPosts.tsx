import { FooterColumn } from "@/components/layout/FooterColumn";
import { footerContent } from "@/lib/content";
import { getRecentPosts } from "@/lib/sanity/recent-posts";

export async function FooterRecentPosts() {
  const posts = await getRecentPosts();
  if (posts.length === 0) return null;

  const links = posts.map((post) => ({ label: post.title, href: `/blog/${post.slug}` }));

  return <FooterColumn title={footerContent.recentPostsTitle} links={links} isSingleLine />;
}
