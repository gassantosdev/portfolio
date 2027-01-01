import type { ReactNode, Ref } from "react";

const ICON_PATHS = {
  play: "M4 2.5v11l9-5.5z",
  pause: "M4 3h3v10H4zm5 0h3v10H9z",
  stop: "M3.5 3.5h9v9h-9z",
};

type SpeechButtonProps = {
  icon: keyof typeof ICON_PATHS;
  onClick: () => void;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
};

export function SpeechButton({ icon, onClick, children, ref }: SpeechButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className="button-feedback inline-flex min-h-12 items-center gap-2.5 rounded-full border-2 border-text-primary bg-bg-primary pr-6 pl-5 font-semibold text-text-primary hover:border-accent hover:text-accent"
    >
      <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d={ICON_PATHS[icon]} />
      </svg>
      {children}
    </button>
  );
}
