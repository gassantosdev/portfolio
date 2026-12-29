import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL(".", import.meta.url));
const eslint = new ESLint({ cwd: root });

// A primeira chamada carrega os plugins, o que passa do tempo padrão.
const LOAD_TIMEOUT_MS = 30_000;

async function findRuleIds(code: string, filePath: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.map((message) => message.ruleId);
}

describe("script de lint", () => {
  it("chama o ESLint direto e falha com qualquer aviso", () => {
    const packageJson = JSON.parse(readFileSync(`${root}/package.json`, "utf8"));

    expect(packageJson.scripts.lint).toBe("eslint . --max-warnings=0");
  });
});

describe("configuração do ESLint", { timeout: LOAD_TIMEOUT_MS }, () => {
  it("acusa o uso de any", async () => {
    const ruleIds = await findRuleIds(
      "export const value: any = 1;\n",
      "lib/example.ts",
    );

    expect(ruleIds).toContain("@typescript-eslint/no-explicit-any");
  });

  it("acusa hook chamado dentro de condição", async () => {
    const code = `import { useState } from "react";

export function Example({ isOpen }: { isOpen: boolean }) {
  if (isOpen) {
    useState(0);
  }
  return null;
}
`;

    const ruleIds = await findRuleIds(code, "components/Example.tsx");

    expect(ruleIds).toContain("react-hooks/rules-of-hooks");
  });

  it.each([
    ".next/server/app/page.js",
    ".cache/generated.js",
    ".example/nested/file.js",
    "components/.cache/generated.ts",
    "out/index.js",
    "build/index.js",
    "coverage/lcov-report/prettify.js",
    "playwright-report/trace/index.js",
    "test-results/output.js",
    "blob-report/output.js",
    "next-env.d.ts",
  ])("ignora %s", async (filePath) => {
    await expect(eslint.isPathIgnored(filePath)).resolves.toBe(true);
  });

  it.each([
    "app/page.tsx",
    "components/sections/HeroSection.tsx",
    "lib/content.ts",
  ])("verifica %s", async (filePath) => {
    await expect(eslint.isPathIgnored(filePath)).resolves.toBe(false);
  });
});
