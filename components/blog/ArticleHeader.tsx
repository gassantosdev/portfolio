import Image from "next/image";
import { ArticleSpeechPlayer } from "@/components/blog/ArticleSpeechPlayer";
import { formatPostDateShort } from "@/lib/blog/format";
import type { PostTopic } from "@/lib/blog/topics";

type ArticleHeaderProps = {
  title: string;
  excerpt?: string | null;
  publishedAt: string;
  topic?: PostTopic;
  cover?: { src: string; alt: string };
  slug: string;
  speechText: string;
};

export function ArticleHeader({
  title,
  excerpt,
  publishedAt,
  topic,
  cover,
  slug,
  speechText,
}: ArticleHeaderProps) {
  return (
    <header>
      <h1 className="font-display m-0 text-[clamp(34px,4.6vw,54px)] leading-[1.12] font-semibold tracking-[-0.04em] text-balance">
        {title}
      </h1>

      {excerpt && <p className="mt-5 text-[22px] leading-normal text-text-secondary">{excerpt}</p>}

      <div className="mt-7 mb-14 flex min-h-12 flex-wrap items-center gap-x-6 gap-y-3">
        <ArticleSpeechPlayer text={speechText} postSlug={slug} postTitle={title} />

        {publishedAt && (
          <p className="text-text-secondary">
            <time dateTime={publishedAt}>{formatPostDateShort(publishedAt).toLowerCase()}</time>
            {topic && `, ${topic}`}
          </p>
        )}
      </div>

      {cover && (
        <div className="relative mb-12 aspect-[16/9] overflow-hidden rounded-[28px]">
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 720px"
          />
        </div>
      )}
    </header>
  );
}
