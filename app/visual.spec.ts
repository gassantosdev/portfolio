import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { siteConfig } from "@/lib/content";

const root = fileURLToPath(new URL("..", import.meta.url));
const css = readFileSync(join(root, "app/globals.css"), "utf8");

const designTokens = [
  ...["bg-primary", "bg-secondary", "bg-control", "text-primary", "text-secondary", "accent"],
  ...["disabled", "field", "action", "on-action", "footer", "on-footer", "on-footer-muted"],
  ...["brand-product", "brand-code-start", "brand-code-middle", "brand-code-end", "mesh"],
  ...[1, 2, 3, 4, 5, 6, 7].map((phase) => `phase-${phase}`),
  // O design não os desenha: linha divisória, erro e sintaxe do código.
  ...["divider", "danger", "syntax-string", "syntax-number", "syntax-function"],
].map((name) => `--color-${name}`);

const fontTokens = ["--font-display", "--font-body", "--font-mono"];

const components = ["app", "components"].flatMap((folder) =>
  readdirSync(join(root, folder), { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".tsx") && !file.endsWith(".spec.tsx"))
    .map((file) => join(folder, file)),
);

const palette =
  "white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const directColor = new RegExp(
  [
    "#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\\b",
    "\\b(?:rgba?|hsla?|oklch)\\(",
    `\\b(?:bg|text|border|outline|ring|fill|stroke|from|via|to|shadow|decoration)-(?:${palette})\\b`,
  ].join("|"),
  "i",
);

describe("visual antigo", () => {
  it("app/globals.css só tem os tokens do design", () => {
    const declared = [...css.matchAll(/(--[\w-]+):/g)].map((match) => match[1]);

    expect([...new Set(declared)].sort()).toEqual([...designTokens, ...fontTokens].sort());
  });

  it("app/globals.css não tem classe além das do código do artigo", () => {
    const selectors = css.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+(?=\{)/g) ?? [];
    const others = selectors
      .flatMap((selector) => selector.split(","))
      .filter((selector) => /\.[a-z]/i.test(selector) && !selector.includes(".blog-code"))
      // A variante do tema escuro usa seletor de atributo, não classe.
      .map((selector) => selector.trim());

    expect(others).toEqual([]);
  });

  it.each(components)("%s não escreve cor direta", (file) => {
    // As imagens geradas usam estilo inline, com as cores de lib/brand.
    expect(readFileSync(join(root, file), "utf8")).not.toMatch(directColor);
  });

  it.each(components)("%s não usa classe nem letreiro do visual antigo", (file) => {
    expect(readFileSync(join(root, file), "utf8")).not.toMatch(
      /glass-|tracking-widest|\buppercase\b[^"]*font-mono|font-mono[^"]*\buppercase\b|SYS\./,
    );
  });

  it("não sobra o selo de disponibilidade do visual antigo", () => {
    expect(siteConfig).not.toHaveProperty("status");
  });
});
