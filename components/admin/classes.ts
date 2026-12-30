/** Botões, links e títulos do admin, nas medidas do restante do site. */
const BUTTON = "min-h-12 rounded-full px-6 text-base font-semibold disabled:opacity-50";

export const PRIMARY_BUTTON = `${BUTTON} bg-action text-on-action`;
export const SECONDARY_BUTTON = `${BUTTON} bg-bg-control text-text-primary`;
export const DANGER_BUTTON = `${BUTTON} bg-bg-control text-danger`;
export const TEXT_LINK =
  "inline-flex min-h-11 items-center font-semibold underline underline-offset-[5px] hover:text-accent";
export const PAGE_TITLE =
  "font-display m-0 text-[clamp(32px,4vw,48px)] leading-[1.12] tracking-[-0.035em] text-balance";
