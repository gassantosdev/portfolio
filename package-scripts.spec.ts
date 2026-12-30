import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageJson: {
  scripts: Record<string, string>;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
} = JSON.parse(readFileSync(fileURLToPath(new URL("package.json", import.meta.url)), "utf8"));

describe("libs removidas", () => {
  it("não instala a framer-motion", () => {
    expect(packageJson.dependencies).not.toHaveProperty("framer-motion");
  });

  it("não instala nem chama o Supabase", () => {
    expect(JSON.stringify(packageJson)).not.toMatch(/supabase/i);
  });
});
