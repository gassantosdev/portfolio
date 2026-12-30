import { useId } from "react";

/** O traço em infinito da marca: a volta do produto e a do código. */
export function BrandMark({ className, label }: { className?: string; label?: string }) {
  const gradientId = useId();
  // Sem nome, o desenho é decorativo: o texto ao lado já diz de quem é.
  const semantics = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };

  return (
    <svg viewBox="-7 21 314 158" className={className} {...semantics}>
      <defs>
        <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="90" y1="70" x2="290" y2="165">
          <stop className="[stop-color:var(--color-brand-code-start)]" />
          <stop offset=".5" className="[stop-color:var(--color-brand-code-middle)]" />
          <stop offset="1" className="[stop-color:var(--color-brand-code-end)]" />
        </linearGradient>
      </defs>
      <path
        className="fill-brand-product"
        d="M101.59 133.91A45 45 0 1 1 105.44 69.89A17 17 0 0 0 130.71 47.14A79 79 0 1 0 128.93 154.78Z"
      />
      <path
        fill={`url(#${gradientId})`}
        d="M134.79 147.94L192.23 72.70A45 45 0 1 1 194.56 130.11A17 17 0 0 0 169.29 152.86A79 79 0 1 0 165.21 52.06L134.72 92H88.12A18 18 0 1 0 88.12 108H122.51L107.77 127.30Z"
      />
    </svg>
  );
}
