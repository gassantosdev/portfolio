"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { captureButtonClick } from "@/lib/analytics/track";
import type { NavItem } from "@/lib/content";

type HeaderNavLinkProps = {
  item: NavItem;
  onSelect: () => void;
};

/** "page" na própria página; "true" nas páginas de dentro, como um artigo do blog. */
function getCurrent(pathname: string, href: string) {
  if (pathname === href) return "page";
  return pathname.startsWith(`${href}/`) ? "true" : undefined;
}

export function HeaderNavLink({ item, onSelect }: HeaderNavLinkProps) {
  const current = getCurrent(usePathname(), item.href);
  const isAnchor = item.href.startsWith("#");

  const handleClick = () => {
    onSelect();
    captureButtonClick({
      buttonId: `nav_${item.href.replace("#", "").replace(/\//g, "_")}`,
      buttonLabel: item.label,
      location: "navigation",
      href: item.href,
    });
  };

  const props = {
    href: item.href,
    onClick: handleClick,
    "aria-current": current,
    className:
      "flex min-h-11 min-w-11 items-center text-text-primary transition-colors hover:text-accent aria-[current]:font-semibold aria-[current]:text-accent lg:justify-center",
  } as const;

  const label = <span className="link-reveal">{item.label}</span>;

  // A âncora é da própria página: o navegador rola sozinho, sem o roteador.
  return isAnchor ? <a {...props}>{label}</a> : <Link {...props}>{label}</Link>;
}
