import Link from "next/link";

type AdminShortcutProps = {
  label: string;
  title: string;
  description: string;
  /** Sem destino, o bloco só informa. */
  href?: string;
  highlight?: string;
};

const BLOCK = "block rounded-[28px] bg-bg-secondary p-6 md:p-8";

export function AdminShortcut({ label, title, description, href, highlight }: AdminShortcutProps) {
  const content = (
    <>
      <p className="text-base text-text-secondary">{label}</p>
      <h2 className="font-display mt-2 text-2xl leading-[1.35] tracking-[-0.025em]">{title}</h2>
      <p className="mt-2 text-pretty text-text-secondary">{description}</p>
      {highlight && <p className="mt-5 font-semibold text-accent">{highlight}</p>}
    </>
  );

  if (!href) return <div className={BLOCK}>{content}</div>;

  return (
    <Link href={href} className={`${BLOCK} [&:hover_h2]:text-accent`}>
      {content}
    </Link>
  );
}
