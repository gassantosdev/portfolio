"use client";

import { useId } from "react";
import { HeaderNavLink } from "@/components/layout/HeaderNavLink";
import { MenuButton } from "@/components/layout/MenuButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { headerContent, navigation } from "@/lib/content";
import { useMobileMenu } from "@/lib/hooks/useMobileMenu";

/*
 * O painel fechado fica invisível, fora do Tab. A visibilidade só entra na transição
 * ao fechar, para o fade aparecer na saída e os itens ficarem prontos logo ao abrir.
 */
const PANEL_OPEN = "visible opacity-100 transition-[opacity,translate]";
const PANEL_CLOSED = "invisible -translate-y-2 opacity-0 transition-[opacity,translate,visibility]";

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
        className={`${isOpen ? PANEL_OPEN : PANEL_CLOSED} absolute inset-x-0 top-full z-40 flex flex-col border-b border-divider bg-bg-primary px-6 pb-3 duration-200 motion-reduce:transition-none lg:visible lg:static lg:translate-none lg:flex-row lg:gap-[26px] lg:border-0 lg:bg-transparent lg:p-0 lg:opacity-100 lg:transition-none`}
      >
        {navigation.map((item) => (
          <li key={item.href}>
            <HeaderNavLink item={item} onSelect={close} />
          </li>
        ))}
        {/* No painel do celular, o botão fecha a lista, na largura toda. */}
        <li className="pt-2 pb-1 lg:p-0">
          <HeaderNavLink item={headerContent.contactLink} onSelect={close} isButton />
        </li>
      </ul>

      <div className="hidden lg:-mr-3 lg:ml-3.5 lg:block">
        <ThemeToggle className="button-feedback" />
      </div>
    </nav>
  );
}
