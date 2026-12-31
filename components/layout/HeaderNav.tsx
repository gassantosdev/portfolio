"use client";

import { useId } from "react";
import { HeaderNavLink } from "@/components/layout/HeaderNavLink";
import { MenuButton } from "@/components/layout/MenuButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { headerContent, navigation } from "@/lib/content";
import { useMobileMenu } from "@/lib/hooks/useMobileMenu";

/**
 * No celular, o tema e o botão do menu ficam na barra e o painel abre abaixo.
 * O botão de tema aparece duas vezes para a ordem do Tab seguir a da tela.
 */
export function HeaderNav() {
  const { isOpen, toggle, close, navRef, buttonRef } = useMobileMenu();
  const panelId = useId();

  return (
    <nav ref={navRef} aria-label={headerContent.navigationLabel} className="flex items-center text-base">
      <div className="-mr-2.5 flex items-center lg:hidden">
        <ThemeToggle className="button-feedback" />
        <MenuButton ref={buttonRef} isOpen={isOpen} controls={panelId} onClick={toggle} />
      </div>

      <ul
        id={panelId}
        className={`${isOpen ? "flex" : "hidden"} absolute inset-x-0 top-full z-40 flex-col border-b border-divider bg-bg-primary px-6 pb-3 lg:static lg:flex lg:flex-row lg:gap-[26px] lg:border-0 lg:bg-transparent lg:p-0`}
      >
        {navigation.map((item) => (
          <li key={item.href}>
            <HeaderNavLink item={item} onSelect={close} />
          </li>
        ))}
      </ul>

      <div className="hidden lg:-mr-3 lg:ml-3.5 lg:block">
        <ThemeToggle className="button-feedback" />
      </div>
    </nav>
  );
}
