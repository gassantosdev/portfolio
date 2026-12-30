import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const css = readFileSync(fileURLToPath(new URL("./globals.css", import.meta.url)), "utf8");

function readTokens(selector: string) {
  const start = css.indexOf(`${selector} {`);
  const block = start < 0 ? "" : css.slice(start, css.indexOf("}", start));
  const declarations = block.matchAll(/(--[\w-]+):\s*([^;]+);/g);
  return Object.fromEntries([...declarations].map(([, name, value]) => [name, value.trim()]));
}

const light = readTokens("@theme static");
const dark = readTokens(':root[data-theme="dark"]');

// Tabela de cores do design: [token, claro, escuro].
const colors = [
  ["bg-primary", "#ffffff", "#0a1030"],
  ["bg-secondary", "#f5f7fc", "#121a42"],
  ["bg-control", "#eff2fa", "#1b2555"],
  ["text-primary", "#0a1030", "#f5f7fc"],
  ["text-secondary", "#505a85", "#aeb7d9"],
  ["accent", "#2350f5", "#9db2ff"],
  ["disabled", "#8791b8", "#5e6994"],
  ["field", "#8791b8", "#8791b8"],
  ["action", "#ff8a1f", "#ff8a1f"],
  ["on-action", "#0a1030", "#0a1030"],
  ["footer", "#0a1030", "#060a20"],
  ["on-footer", "#ffffff", "#ffffff"],
  ["on-footer-muted", "#aeb7d9", "#aeb7d9"],
  ["brand-product", "#0a1030", "#ffffff"],
  ["brand-code-start", "#12d6e8", "#12d6e8"],
  ["brand-code-middle", "#3d8bff", "#3d8bff"],
  ["brand-code-end", "#7a3df5", "#7a3df5"],
  ["phase-1", "#0a1030", "#dce4ff"],
  ["phase-2", "#0e1b51", "#c6d3ff"],
  ["phase-3", "#122572", "#afc1ff"],
  ["phase-4", "#163092", "#98afff"],
  ["phase-5", "#1b3bb3", "#809cff"],
  ["phase-6", "#1f45d4", "#688aff"],
  ["phase-7", "#2350f5", "#4f78ff"],
];

/** Contraste da WCAG entre duas cores #rrggbb. */
function contrast(first: string, second: string) {
  const [high, low] = [first, second]
    .map((color) => {
      const [red, green, blue] = [1, 3, 5].map((start) => {
        const channel = parseInt(color.slice(start, start + 2), 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    })
    .sort((a, b) => b - a);

  return (high + 0.05) / (low + 0.05);
}

describe("tokens de cor", () => {
  it.each(colors)("%s no tema claro e no escuro", (token, lightColor, darkColor) => {
    expect(light[`--color-${token}`]?.toLowerCase()).toBe(lightColor);
    // Sem valor próprio no escuro, vale o do claro.
    expect((dark[`--color-${token}`] ?? light[`--color-${token}`])?.toLowerCase()).toBe(darkColor);
  });

  it("tem uma cor própria para a malha em cada tema", () => {
    expect(light["--color-mesh"]).toBeDefined();
    expect(dark["--color-mesh"]).toBeDefined();
    expect(dark["--color-mesh"]).not.toBe(light["--color-mesh"]);
  });

  const syntaxTokens = [
    "text-primary",
    "text-secondary",
    "accent",
    "syntax-string",
    "syntax-number",
    "syntax-function",
  ];

  it.each(syntaxTokens)("o código usa %s, que muda com o tema e tem contraste AA", (token) => {
    const name = `--color-${token}`;

    expect(css).toMatch(new RegExp(`\\.blog-code[^{}]*\\{\\s*color: var\\(${name}\\)`));
    expect(dark[name]).toBeDefined();
    expect(dark[name]).not.toBe(light[name]);
    for (const theme of [light, dark]) {
      expect(contrast(theme[name], theme["--color-bg-secondary"])).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("usa Sora nos títulos, Hanken Grotesk no texto e a mono do sistema no código", () => {
    expect(light["--font-display"]).toContain("var(--font-sora)");
    expect(light["--font-body"]).toContain("var(--font-hanken-grotesk)");
    expect(light["--font-mono"]).toMatch(/^ui-monospace/);
  });
});
