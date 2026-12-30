import type { Ref } from "react";
import { headerContent } from "@/lib/content";

type MenuButtonProps = {
  ref: Ref<HTMLButtonElement>;
  isOpen: boolean;
  controls: string;
  onClick: () => void;
};

export function MenuButton({ ref, isOpen, controls, onClick }: MenuButtonProps) {
  const label = isOpen ? headerContent.closeMenu : headerContent.openMenu;

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-expanded={isOpen}
      aria-controls={controls}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-text-primary transition-colors hover:text-accent"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d={isOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
      </svg>
    </button>
  );
}
