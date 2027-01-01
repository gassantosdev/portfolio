type SectionTitleProps = {
  id: string;
  children: string;
};

export function SectionTitle({ id, children }: SectionTitleProps) {
  return (
    <h2
      data-reveal
      id={id}
      className="font-display m-0 text-[clamp(32px,4vw,48px)] leading-[1.12] tracking-[-0.035em] text-balance"
    >
      {children}
    </h2>
  );
}
