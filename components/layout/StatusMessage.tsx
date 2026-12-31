import Link from "next/link";
import { UnderlinedText } from "@/components/layout/UnderlinedText";
import { errorPagesContent } from "@/lib/content";

type StatusMessageProps = {
  title: string;
  description: string;
  /** Ação principal, antes dos links para o início e o blog. */
  children?: React.ReactNode;
};

export function StatusMessage({ title, description, children }: StatusMessageProps) {
  return (
    <div className="mx-auto max-w-[1080px] px-6 pt-20 pb-32">
      <h1 className="font-display m-0 text-[clamp(40px,6vw,72px)] leading-[1.06] tracking-[-0.045em] text-balance">
        {title}
      </h1>
      <p className="mt-5 max-w-[620px] text-[clamp(20px,2vw,24px)] leading-normal text-pretty text-text-secondary">
        {description}
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
        {children}
        {errorPagesContent.links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="inline-flex min-h-12 items-center font-semibold text-accent"
          >
            <UnderlinedText>{link.label}</UnderlinedText>
          </Link>
        ))}
      </div>
    </div>
  );
}
