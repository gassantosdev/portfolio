import Link from "next/link";

export type FooterLink = { label: string; href: string };

type FooterColumnProps = {
  title: string;
  links: FooterLink[];
};

const linkClassName =
  "inline-flex min-h-11 min-w-11 items-center text-balance wrap-anywhere text-on-footer-muted hover:text-on-footer";

export function FooterColumn({ title, links }: FooterColumnProps) {
  return (
    <div className="min-w-0">
      <h2 className="font-display mb-2 text-base leading-[1.4] tracking-[-0.01em]">{title}</h2>
      <ul className="leading-[1.4]">
        {links.map((link) => (
          <li key={`${link.href} ${link.label}`}>
            {/* Páginas do site passam pelo roteador; o resto é do navegador. */}
            {link.href.startsWith("/") ? (
              <Link href={link.href} className={linkClassName}>
                {link.label}
              </Link>
            ) : (
              <a href={link.href} className={linkClassName}>
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
