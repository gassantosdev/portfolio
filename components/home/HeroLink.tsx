"use client";

import Link from "next/link";
import { captureButtonClick } from "@/lib/analytics/track";

type HeroLinkProps = {
  id: string;
  label: string;
  href: string;
  className: string;
};

export function HeroLink({ id, label, href, className }: HeroLinkProps) {
  const trackClick = () =>
    captureButtonClick({ buttonId: id, buttonLabel: label, location: "hero", href });

  return (
    <Link href={href} onClick={trackClick} className={className}>
      {label}
    </Link>
  );
}
