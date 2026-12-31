import Link from "next/link";

export type FooterLink = { label: string; href: string };

type FooterColumnProps = {
  title: string;
  links: FooterLink[];
  /** Corta o texto longo com reticências e mostra o inteiro ao passar o mouse. */
  isSingleLine?: boolean;
};

const linkClassName = "min-h-11 min-w-11 items-center text-on-footer-muted transition-colors hover:text-on-footer";

export function FooterColumn({ title, links, isSingleLine = false }: FooterColumnProps) {
  return (
    <div className="min-w-0">
      <h2 className="font-display mb-2 text-base leading-[1.4] tracking-[-0.01em]">{title}</h2>
      <ul className="leading-[1.4]">
        {links.map(({ label, href }) => {
          const props = {
            href,
            title: isSingleLine ? label : undefined,
            className: `${linkClassName} ${isSingleLine ? "flex" : "inline-flex text-balance wrap-anywhere"}`,
            children: isSingleLine ? <span className="truncate">{label}</span> : label,
          };

          return (
            // Páginas do site passam pelo roteador; o resto é do navegador.
            <li key={`${href} ${label}`}>{href.startsWith("/") ? <Link {...props} /> : <a {...props} />}</li>
          );
        })}
      </ul>
    </div>
  );
}
