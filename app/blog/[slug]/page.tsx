import type { Metadata } from "next";
import { BackToBlogLink } from "@/components/blog/BackToBlogLink";
import { PostTags } from "@/components/blog/PostTags";
import { notFound } from "next/navigation";
import { ArticleHeader } from "@/components/blog/ArticleHeader";
import { ArticleShell } from "@/components/blog/ArticleShell";
import { TrackOnce } from "@/components/analytics/TrackOnce";
import { AnalyticsEvents } from "@/lib/analytics/events";
import { PortableTextRenderer } from "@/components/blog/PortableTextRenderer";
import { PostReferences } from "@/components/blog/PostReferences";
import { CommentsSection } from "@/components/blog/CommentsSection";
import { buildArticleSpeechText } from "@/lib/blog/speech-text";
import { getApprovedComments } from "@/lib/comments/moderate";
import { blogFallbackContent, siteConfig } from "@/lib/content";
import { imageAlt, urlForHeroImage, urlForOgImage } from "@/lib/sanity/post-images";
import { getPostBySlug, getPostSlugs } from "@/lib/sanity/fetch";
import { tryRead } from "@/lib/sanity/try-read";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleData } from "@/lib/seo/structured-data";
import { BlogNotice } from "@/components/blog/BlogNotice";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await tryRead(getPostBySlug(slug), "post");

  if (post === undefined) {
    return {
      title: blogFallbackContent.articleTitle,
      alternates: { canonical: `${siteConfig.url}/blog/${slug}` },
    };
  }

  if (!post) {
    return { title: "Post não encontrado" };
  }

  const description = post.excerpt ?? `Artigo de ${siteConfig.name}`;
  const ogImage = post.ogImage ? urlForOgImage(post.ogImage) : undefined;
  const ogAlt = imageAlt(post.ogImage, post.title);

  return {
    title: post.title,
    description,
    alternates: { canonical: `${siteConfig.url}/blog/${slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      publishedTime: post.publishedAt,
      url: `${siteConfig.url}/blog/${slug}`,
      images: ogImage ? [{ url: ogImage, alt: ogAlt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await tryRead(getPostBySlug(slug), "post");

  // Falha de leitura não é artigo inexistente: responder 404 tiraria o endereço do ar.
  if (post === undefined) {
    return (
      <ArticleShell>
        <BackToBlogLink />
        <h1 className="font-display my-6 text-[clamp(34px,4.6vw,54px)] leading-[1.12] font-semibold tracking-[-0.04em]">
          {blogFallbackContent.articleTitle}
        </h1>
        <BlogNotice message={blogFallbackContent.articleUnavailable} />
      </ArticleShell>
    );
  }

  if (!post) {
    notFound();
  }

  const imageUrl = post.heroImage ? urlForHeroImage(post.heroImage) : null;
  const heroAlt = imageAlt(post.heroImage, post.title);
  const speechText = buildArticleSpeechText(post.title, post.excerpt, post.body, post.references);

  return (
    <ArticleShell>
      <TrackOnce
        event={AnalyticsEvents.blogPostViewed}
        properties={{
          post_id: post._id,
          post_slug: post.slug,
          post_title: post.title,
          tags: post.tags,
        }}
      />
      <JsonLd data={articleData(post, imageUrl ?? undefined)} />
      <BackToBlogLink />

      <ArticleHeader
        title={post.title}
        excerpt={post.excerpt}
        publishedAt={post.publishedAt}
        topic={post.topic}
        cover={imageUrl ? { src: imageUrl, alt: heroAlt } : undefined}
        slug={post.slug}
        speechText={speechText}
      />

      <div className="flex flex-col gap-[22px] text-[19px] leading-[1.7]">
        <PortableTextRenderer value={post.body} />
      </div>

      <PostTags tags={post.tags} />

      {post.references && post.references.length > 0 && (
        <PostReferences references={post.references} />
      )}

      <CommentsSection
        postId={post._id}
        postSlug={post.slug}
        postTitle={post.title}
        comments={await getApprovedComments(post._id)}
      />
    </ArticleShell>
  );
}
