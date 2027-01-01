import type { PostTopic } from "@/lib/blog/topics";
import { blogPageContent } from "@/lib/content";

type BlogFiltersProps = {
  query: string;
  onQueryChange: (query: string) => void;
  topic: PostTopic | null;
  topics: PostTopic[];
  onTopicChange: (topic: PostTopic | null) => void;
};

export function BlogFilters({ query, onQueryChange, topic, topics, onTopicChange }: BlogFiltersProps) {
  const options = [null, ...topics];

  return (
    <div className="mb-10 flex flex-wrap items-end gap-x-8 gap-y-5">
      <div className="max-w-[340px] flex-[1_1_260px]">
        <label htmlFor="busca" className="mb-1.5 block text-base text-text-secondary">
          {blogPageContent.searchLabel}
        </label>
        <input
          id="busca"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          className="min-h-12 w-full rounded-full border-2 border-field bg-bg-primary px-5 text-text-primary focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent"
        />
      </div>

      {topics.length > 0 && (
        <div role="group" aria-label={blogPageContent.topicsLabel} className="flex flex-wrap gap-2">
          {options.map((option) => (
            <button
              key={option ?? blogPageContent.allTopics}
              type="button"
              aria-pressed={option === topic}
              onClick={() => onTopicChange(option)}
              className="button-feedback min-h-11 rounded-full bg-bg-control px-5 text-base font-semibold text-text-primary aria-pressed:bg-text-primary aria-pressed:text-bg-primary"
            >
              {option ?? blogPageContent.allTopics}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
