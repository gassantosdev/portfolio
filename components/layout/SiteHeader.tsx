"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/layout/BrandMark";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { captureButtonClick } from "@/lib/analytics/track";
import { siteConfig } from "@/lib/content";

export function SiteHeader() {
  const isHome = usePathname() === "/";

  const trackBrandClick = () => {
    if (!isHome) return;
    captureButtonClick({ buttonId: "nav_inicio", buttonLabel: "Início", location: "navigation", href: "/" });
  };

  return (
    <header id="topo" className="relative z-20 mx-auto flex max-w-[1080px] items-center justify-between gap-x-2 px-6 py-3.5 lg:gap-x-8">
      <Link
        href="/"
        onClick={trackBrandClick}
        className="font-display flex min-h-11 items-center gap-2 text-[0.9375rem] tracking-[-0.01em] text-text-primary hover:text-accent sm:gap-3 sm:text-base"
      >
        <BrandMark className="h-[22px] w-11 shrink-0" />
        {siteConfig.name}
      </Link>
      <HeaderNav />
    </header>
  );
}
