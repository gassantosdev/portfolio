import { ReferenceKindIcon } from "@/components/blog/ReferenceKindIcon";
import { UnderlinedText } from "@/components/layout/UnderlinedText";
import type { PostReference } from "@/lib/sanity/types";

export function ReferenceItem({ reference }: { reference: PostReference }) {
  return (
    <li className="flex gap-3 border-t border-divider py-3">
      <ReferenceKindIcon kind={reference.kind} />

      <div className="min-w-0 flex-1">
        {reference.url ? (
          <a
            href={reference.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 max-w-full items-center transition-colors hover:text-accent"
          >
            <UnderlinedText className="min-w-0">{reference.title}</UnderlinedText>
          </a>
        ) : (
          <p className="flex min-h-11 items-center">
            <span className="min-w-0">{reference.title}</span>
          </p>
        )}

        {reference.note && <p className="text-base text-text-secondary">{reference.note}</p>}

        {reference.url && <p className="truncate text-[15px] text-text-secondary">{reference.url}</p>}
      </div>
    </li>
  );
}
