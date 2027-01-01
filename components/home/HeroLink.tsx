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
  // Só a âncora nativa atualiza o `:target`, que mostra na hora o bloco à espera; o `Link` não.
  const Anchor = href.startsWith("#") ? "a" : Link;

  return (
    <Anchor href={href} onClick={trackClick} className={className}>
      {isUnderlined ? <UnderlinedText>{label}</UnderlinedText> : label}
    </Anchor>
  );
}
