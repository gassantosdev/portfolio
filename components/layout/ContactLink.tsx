"use client";

import { UnderlinedText } from "@/components/layout/UnderlinedText";
import { captureButtonClick } from "@/lib/analytics/track";

type ContactLinkProps = {
  label: string;
  href: string;
};

export function ContactLink({ label, href }: ContactLinkProps) {
  const trackClick = () =>
    captureButtonClick({
      buttonId: `contact_${label.toLowerCase()}`,
      buttonLabel: label,
      location: "contact_section",
      href,
    });

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={trackClick}
      className="flex min-h-11 min-w-11 items-center font-semibold transition-colors hover:text-accent"
    >
      <UnderlinedText>{label}</UnderlinedText>
    </a>
  );
}
