export function PostTags({ tags }: { tags?: string[] | null }) {
  if (!tags?.length) return null;

  return (
    <ul aria-label="Tags" className="mt-12 flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li
          key={tag}
          className="max-w-full rounded-full bg-bg-control px-4 py-1 text-base text-text-secondary"
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}
