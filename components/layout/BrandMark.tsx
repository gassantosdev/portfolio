import { useId } from "react";
import { brandMark } from "@/lib/brand";

/** O traço em infinito da marca: a volta do produto e a do código. */
export function BrandMark({ className, label }: { className?: string; label?: string }) {
  const gradientId = useId();
  // Sem nome, o desenho é decorativo: o texto ao lado já diz de quem é.
  const semantics = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };

  return (
    <svg viewBox={brandMark.viewBox} className={className} {...semantics}>
      <defs>
        <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" {...brandMark.gradient}>
          <stop className="[stop-color:var(--color-brand-code-start)]" />
          <stop offset=".5" className="[stop-color:var(--color-brand-code-middle)]" />
          <stop offset="1" className="[stop-color:var(--color-brand-code-end)]" />
        </linearGradient>
      </defs>
      <path className="fill-brand-product" d={brandMark.product} />
      <path fill={`url(#${gradientId})`} d={brandMark.code} />
    </svg>
  );
}
