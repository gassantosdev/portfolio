import { ArticleSpeechPlayer } from "@/components/blog/ArticleSpeechPlayer";

type ArticleHeaderProps = {
  title: string;
  excerpt?: string | null;
  tags?: string[] | null;
  publishedAt: string;
  slug: string;
  speechText: string;
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date(date));
}

export function ArticleHeader({
  title,
  excerpt,
  tags,
  publishedAt,
  slug,
  speechText,
}: ArticleHeaderProps) {
  return (
    <header>
      <div className="flex items-center justify-between gap-4">
        <time dateTime={publishedAt} className="font-mono text-xs tracking-widest text-accent uppercase">
          {formatDate(publishedAt)}
        </time>

        <ArticleSpeechPlayer text={speechText} postSlug={slug} postTitle={title} />
      </div>

      <h1 className="font-display mt-4 text-4xl font-bold tracking-tight text-text-primary md:text-5xl lg:text-6xl">
        {title}
      </h1>

      {excerpt && (
        <p className="mt-5 text-lg leading-relaxed text-text-secondary md:text-xl">{excerpt}</p>
      )}

      {tags && tags.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li
              key={tag}
              className="font-mono max-w-full rounded-full border border-glass-border px-2.5 py-1 text-[10px] tracking-widest text-text-secondary uppercase"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
