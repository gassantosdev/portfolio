import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("db/migrations/20261230120000_comments_unescape_body.sql", "utf8");
const statements = sql
  .split("\n")
  .filter((line) => !line.startsWith("--"))
  .join(" ")
  .replace(/\s+/g, " ")
  .trim();

// `&amp;` por último: antes disso, `&amp;lt;` viraria `&lt;` e depois `<`.
const unescaped = "replace(replace(replace(body, '&lt;', '<'), '&gt;', '>'), '&amp;', '&')";

describe("migration dos comentários antigos", () => {
  it("desfaz as três trocas, com &amp; por último", () => {
    expect(statements).toContain(`update comments set body = ${unescaped} where`);
  });

  it("pula o texto que ficaria fora do tamanho aceito pela tabela", () => {
    expect(statements).toContain(`char_length(${unescaped}) between 3 and 2000`);
  });

  it("só altera a coluna do texto, dos comentários escapados", () => {
    expect(statements).toContain("where body ~ '&(lt|gt|amp);' and");
    expect(statements.match(/;(?= |$)/g)).toHaveLength(1);
  });

  it("traz em comentário o select que mostra antes o que vai mudar", () => {
    const preview = sql
      .split("\n")
      .filter((line) => line.startsWith("--"))
      .map((line) => line.slice(2))
      .join(" ")
      .replace(/\s+/g, " ");

    expect(preview).toContain(`select id, body as atual, ${unescaped} as novo from comments`);
    expect(preview).toContain(`char_length(${unescaped}) between 3 and 2000`);
  });
});
