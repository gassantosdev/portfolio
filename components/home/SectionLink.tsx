import Link from "next/link";
import { UnderlinedText } from "@/components/layout/UnderlinedText";

type SectionLinkProps = {
  label: string;
  href: string;
};

export function SectionLink({ label, href }: SectionLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center font-semibold text-accent"
    >
      <UnderlinedText>{label}</UnderlinedText>
    </Link>
  );
}
