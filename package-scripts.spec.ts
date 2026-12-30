import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageJson: {
  scripts: Record<string, string>;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
} = JSON.parse(readFileSync(fileURLToPath(new URL("package.json", import.meta.url)), "utf8"));

const databaseScripts = Object.entries(packageJson.scripts).filter(([name]) =>
  name.startsWith("db:"),
);

describe("libs removidas", () => {
  it("não instala a framer-motion", () => {
    expect(packageJson.dependencies).not.toHaveProperty("framer-motion");
  });
});

describe("atalhos de banco", () => {
  it("mantém os três atalhos db:*", () => {
    expect(databaseScripts.map(([name]) => name)).toEqual([
      "db:push",
      "db:migration:new",
      "db:types",
    ]);
  });

  it.each(databaseScripts)("%s chama a CLI com npx supabase", (_name, command) => {
    expect(command).toMatch(/^npx supabase /);
  });

  it("não instala a CLI do Supabase no projeto", () => {
    const installed = { ...packageJson.dependencies, ...packageJson.devDependencies };

    expect(installed).not.toHaveProperty("supabase");
  });
});
