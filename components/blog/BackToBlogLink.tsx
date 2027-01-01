"use client";

import Link from "next/link";
import { UnderlinedText } from "@/components/layout/UnderlinedText";
import { captureButtonClick } from "@/lib/analytics/track";

export function BackToBlogLink() {
  return (
    <Link
      href="/blog"
      onClick={() =>
        captureButtonClick({
          buttonId: "back_to_blog",
          buttonLabel: "Voltar ao blog",
          location: "blog_post",
          href: "/blog",
        })
      }
      className="mb-5 inline-flex min-h-11 items-center font-semibold text-accent"
    >
      <UnderlinedText>Voltar ao blog</UnderlinedText>
    </Link>
  );
}
