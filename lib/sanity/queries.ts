export const postListQuery = `*[_type == "post" && defined(slug.current) && defined(title)] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  topic
}`;

export const postBySlugQuery = `*[_type == "post" && slug.current == $slug][0] {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  "listImage": coalesce(listImage, heroImage),
  "heroImage": coalesce(heroImage, listImage),
  "ogImage": coalesce(ogImage, heroImage, listImage),
  tags,
  topic,
  body,
  references[]{
    _key,
    title,
    url,
    kind,
    note
  }
}`;

export const postSlugsQuery = `*[_type == "post" && defined(slug.current)]{
  "slug": slug.current,
  publishedAt
}`;

export const postsSitemapQuery = `*[_type == "post" && defined(slug.current)] | order(publishedAt desc) {
  "slug": slug.current,
  publishedAt
}`;

export const recentPostsQuery = `*[_type == "post" && defined(slug.current) && defined(title)] | order(publishedAt desc) [0...3] {
  title,
  "slug": slug.current,
  publishedAt
}`;

export const postsByIdsQuery = `*[_type == "post" && _id in $ids]{
  _id,
  title,
  "slug": slug.current
}`;
