import type { TimelineEntry } from "@/lib/about-content";

type TimelineProps = { id: string; title: string; entries: TimelineEntry[] };

export function Timeline({ id, title, entries }: TimelineProps) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-[1080px] px-6 pb-22">
      <div className="flex flex-col gap-5 lg:flex-row lg:gap-16">
        <h2
          data-reveal
          id={id}
          className="font-display m-0 text-[21px] leading-[1.35] tracking-[-0.02em] lg:flex-[1_1_300px]"
        >
          {title}
        </h2>
        <ul className="m-0 flex min-w-0 list-none flex-col gap-3.5 p-0 lg:flex-[2_1_520px]">
          {entries.map((entry) => (
            <li data-reveal key={`${entry.period} ${entry.place}`} className="sm:flex sm:gap-8">
              <span className="block text-text-secondary sm:w-[180px] sm:flex-none">
                {entry.period}
              </span>
              <span className="block min-w-0 sm:flex-1">
                {entry.title}
                <span className="text-text-secondary">, {entry.place}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
