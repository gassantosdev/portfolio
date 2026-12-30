import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { moderationPage, rejectFormPage } from "./html";

const css = readFileSync(fileURLToPath(new URL("../../app/globals.css", import.meta.url)), "utf8");

function readToken(selector: string, token: string) {
  const block = css.slice(css.indexOf(`${selector} {`));
  return new RegExp(`--color-${token}:\\s*(#[0-9a-f]{6})`, "i").exec(block)?.[1];
}

const pages = [
  ["de resultado", moderationPage("Comentário aprovado", "Publicado.")],
  ["de erro", moderationPage("Token inválido", "Link inválido.", false)],
  ["de rejeição", rejectFormPage("token-ficticio")],
];

const hostile = `"><script>alert('x')</script>&`;
const escaped = "&quot;&gt;&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;&amp;";

describe.each(pages)("página %s", (_name, html) => {
  const [light, dark = ""] = html.split("@media (prefers-color-scheme: dark)");

  it("tem as cores do tema claro e, pelo sistema, as do escuro", () => {
    for (const token of ["bg-primary", "bg-secondary", "text-primary", "text-secondary", "accent"]) {
      expect(light.toLowerCase()).toContain(readToken("@theme static", token));
      expect(dark.toLowerCase()).toContain(readToken(':root[data-theme="dark"]', token));
    }
  });

  it("continua fora dos buscadores", () => {
    expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
  });

  it("não usa o visual antigo nem estilo no elemento", () => {
    expect(html).not.toMatch(/#050508|#00d4ff|#e2e8f0|#94a3b8|style="/i);
  });
});

describe("texto exibido no HTML", () => {
  it("escapa o título e a mensagem", () => {
    const html = moderationPage(hostile, hostile);

    expect(html).not.toContain("<script>");
    expect(html).toContain(`<title>${escaped}</title>`);
    expect(html).toContain(`<h1>${escaped}</h1>`);
    expect(html).toContain(`<p>${escaped}</p>`);
  });

  it("escapa o token", () => {
    const html = rejectFormPage(hostile);

    expect(html).not.toContain("<script>");
    expect(html).toContain(`name="token" value="${escaped}"`);
  });
});
