import { headerContent } from "@/lib/content";

/** Fica fora da tela até receber o foco pelo teclado. */
export function SkipLink({ targetId }: { targetId: string }) {
  return (
    <a
      href={`#${targetId}`}
      className="absolute top-2 left-4 z-50 flex min-h-11 -translate-y-24 items-center rounded-full bg-text-primary px-5 font-semibold text-bg-primary focus:translate-y-0"
    >
      {headerContent.skipLink}
    </a>
  );
}
