import { getSanityClient } from "./client";
import {
  postBySlugQuery,
  postListQuery,
  postsByIdsQuery,
  postsSitemapQuery,
  postSlugsQuery,
} from "./queries";
import { withKnownTopic } from "./topic";
import { tryRead } from "./try-read";
import type { Post, PostListItem } from "./types";

export async function getPostList(): Promise<PostListItem[]> {
  const sanity = getSanityClient();
  if (!sanity) return [];

  const posts = await sanity.fetch<PostListItem[] | null>(
    postListQuery,
    {},
    { next: { tags: ["posts"] } },
  );

  return (posts ?? []).map(withKnownTopic);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const sanity = getSanityClient();
  if (!sanity) return null;

  const post = await sanity.fetch<Post | null>(
    postBySlugQuery,
    { slug },
    { next: { tags: [`post:${slug}`] } }
  );

  return post && withKnownTopic(post);
}

export async function getPostSlugs(): Promise<string[]> {
  const sanity = getSanityClient();
  if (!sanity) return [];

  // Sem os slugs no build, cada artigo é gerado no primeiro acesso.
  const rows = await tryRead(sanity.fetch<{ slug: string }[]>(postSlugsQuery), "post slugs");
  return (rows ?? []).map((row) => row.slug).filter(Boolean);
}

export async function getPostsForSitemap(): Promise<{ slug: string; publishedAt: string }[]> {
  const sanity = getSanityClient();
  if (!sanity) return [];

  return sanity.fetch(postsSitemapQuery);
}

export type PostPath = {
  slug: string;
  title: string;
};

export async function getPostPathsByIds(ids: string[]): Promise<Record<string, PostPath>> {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  if (uniqueIds.length === 0) return {};

  const sanity = getSanityClient();
  if (!sanity) return {};

  const rows = await tryRead(
    sanity.fetch<{ _id: string; slug: string; title: string }[]>(postsByIdsQuery, {
      ids: uniqueIds,
    }),
    "post paths",
  );

  return Object.fromEntries(
    (rows ?? [])
      .filter((row) => row._id && row.slug)
      .map((row) => [row._id, { slug: row.slug, title: row.title }])
  );
}
