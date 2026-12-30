"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";

const CONTENT_ID = "conteudo";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname.startsWith("/blog/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <SkipLink targetId={CONTENT_ID} />
      <SiteHeader />
      <main id={CONTENT_ID} tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
