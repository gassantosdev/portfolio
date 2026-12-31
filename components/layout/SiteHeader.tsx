"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/layout/BrandMark";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { captureButtonClick } from "@/lib/analytics/track";
import { siteConfig } from "@/lib/content";
import { useFloatingHeader, type HeaderState } from "@/lib/hooks/useFloatingHeader";

// A linha é uma sombra, para não mudar a altura do cabeçalho.
const STATE_CLASSES: Record<HeaderState, string> = {
  static: "relative",
  top: "sticky",
  floating: "sticky bg-bg-primary shadow-[0_1px_0] shadow-divider",
  // Sem a linha: a sombra passa da caixa e apareceria no alto da tela.
  hidden: "sticky -translate-y-full bg-bg-primary",
};

/*
 * Com o foco do teclado, o cabeçalho volta na hora e anula o `scroll-padding-top` da página.
 * Sem isso, o navegador rola a página para mostrar o item focado.
 */
const FOCUS_CLASSES = "has-[:focus-visible]:translate-y-0 has-[:focus-visible]:transition-none **:-scroll-mt-18";

export function SiteHeader() {
  const isHome = usePathname() === "/";
  const { headerRef, state } = useFloatingHeader();

  const trackBrandClick = () => {
    if (!isHome) return;
    captureButtonClick({ buttonId: "nav_inicio", buttonLabel: "Início", location: "navigation", href: "/" });
  };

  return (
    <header
      ref={headerRef}
      data-site-header={state}
      className={`top-0 z-20 transition-[translate,background-color,box-shadow] duration-200 motion-reduce:transition-none ${FOCUS_CLASSES} ${STATE_CLASSES[state]}`}
    >
      <div className="relative mx-auto flex max-w-[1080px] items-center justify-between gap-x-2 px-6 py-3.5 lg:gap-x-8">
        <Link
          href="/"
          onClick={trackBrandClick}
          className="font-display flex min-h-11 items-center gap-2 text-[0.9375rem] tracking-[-0.01em] text-text-primary transition-colors hover:text-accent sm:gap-3 sm:text-base"
        >
          <BrandMark className="h-[22px] w-11 shrink-0" />
          {siteConfig.name}
        </Link>
        <HeaderNav />
      </div>
    </header>
  );
}
