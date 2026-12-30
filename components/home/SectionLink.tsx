import Link from "next/link";

type SectionLinkProps = {
  label: string;
  href: string;
};

export function SectionLink({ label, href }: SectionLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-[5px]"
    >
      {label}
    </Link>
  );
}
