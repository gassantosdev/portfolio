import type { Ref } from "react";
import { headerContent } from "@/lib/content";

// Cada traço gira no próprio centro; os das pontas vão até o meio e formam o X.
const LINE = "transition-[translate,rotate,opacity] duration-200 motion-reduce:transition-none";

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
      className="button-feedback flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-text-primary hover:text-accent"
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
        <path d="M4 7h16" className={`${LINE} origin-[12px_7px] ${isOpen ? "translate-y-[5px] rotate-45" : ""}`} />
        <path d="M4 12h16" className={`${LINE} ${isOpen ? "opacity-0" : ""}`} />
        <path d="M4 17h16" className={`${LINE} origin-[12px_17px] ${isOpen ? "-translate-y-[5px] -rotate-45" : ""}`} />
      </svg>
    </button>
  );
}
