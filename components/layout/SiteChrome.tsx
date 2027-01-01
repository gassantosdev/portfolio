"use client";

import { usePathname } from "next/navigation";
import { RevealOnScroll } from "@/components/layout/RevealOnScroll";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";

const CONTENT_ID = "conteudo";

type SiteChromeProps = {
  children: React.ReactNode;
  /** Contato e rodapé. Chegam prontos, porque são montados no servidor. */
  closing: React.ReactNode;
};

export function SiteChrome({ children, closing }: SiteChromeProps) {
  const pathname = usePathname();

  if (pathname.startsWith("/blog/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Alvo de "Voltar ao topo": o cabeçalho flutua e não serve de âncora. */}
      <div id="topo" />
      <SkipLink targetId={CONTENT_ID} />
      <SiteHeader />
      <main id={CONTENT_ID} tabIndex={-1}>
        {children}
      </main>
      {closing}
      <RevealOnScroll />
    </>
  );
}
