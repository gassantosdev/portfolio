import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL(".", import.meta.url));
const ignoredFolders = new Set(["node_modules", "e2e", "coverage", "build", "out"]);
const publicDefaults: Record<string, string> = { NEXT_PUBLIC_SANITY_DATASET: "production" };

function sourceFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      const skip = entry.name.startsWith(".") || ignoredFolders.has(entry.name);
      return skip ? [] : sourceFiles(path);
    }
    const isSource = /\.(ts|tsx|js|mjs)$/.test(entry.name) && !/\.spec\.tsx?$/.test(entry.name);
    return isSource ? [path] : [];
  });
}

function variablesReadByCode(): string[] {
  const names = sourceFiles(root).flatMap((file) =>
    [...readFileSync(file, "utf8").matchAll(/process\.env(?:\.|\[["'])([A-Z0-9_]+)/g)].map(
      (match) => match[1],
    ),
  );
  return [...new Set(names)].filter((name) => name !== "NODE_ENV").sort();
}

function exampleEntries(): [string, string][] {
  return readFileSync(join(root, ".env.example"), "utf8")
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"))
    .map((line) => {
      const [name, ...value] = line.split("=");
      return [name.trim(), value.join("=").trim()];
    });
}

describe(".env.example", () => {
  it("lista toda variável lida pelo código com process.env", () => {
    const listed = new Set(exampleEntries().map(([name]) => name));

    expect(variablesReadByCode().filter((name) => !listed.has(name))).toEqual([]);
  });

  it("não traz valor de segredo", () => {
    const filled = exampleEntries().filter(
      ([name, value]) => value !== "" && publicDefaults[name] !== value,
    );

    expect(filled.map(([name]) => name)).toEqual([]);
  });
});
