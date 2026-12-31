"use client";

import Link from "next/link";
import { UnderlinedText } from "@/components/layout/UnderlinedText";
import { captureButtonClick } from "@/lib/analytics/track";

type HeroLinkProps = {
  id: string;
  label: string;
  href: string;
  className: string;
  /** O link de texto leva a linha; o botão, não. */
  isUnderlined?: boolean;
};

export function HeroLink({ id, label, href, className, isUnderlined = false }: HeroLinkProps) {
  const trackClick = () =>
    captureButtonClick({ buttonId: id, buttonLabel: label, location: "hero", href });

  return (
    <Link href={href} onClick={trackClick} className={className}>
      {isUnderlined ? <UnderlinedText>{label}</UnderlinedText> : label}
    </Link>
  );
}
