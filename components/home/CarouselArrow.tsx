type CarouselArrowProps = {
  label: string;
  direction: "previous" | "next";
  isDisabled: boolean;
  onClick: () => void;
};

const paths = {
  previous: "M16 10H4M9 5l-5 5 5 5",
  next: "M4 10h12M11 5l5 5-5 5",
};

export function CarouselArrow({ label, direction, isDisabled, onClick }: CarouselArrowProps) {
  // aria-disabled em vez de disabled: o foco do teclado não se perde ao chegar à ponta.
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={isDisabled}
      onClick={onClick}
      className="button-feedback flex size-12 items-center justify-center rounded-full border-0 bg-bg-control p-0 text-text-primary aria-disabled:cursor-not-allowed aria-disabled:text-disabled"
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d={paths[direction]}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
