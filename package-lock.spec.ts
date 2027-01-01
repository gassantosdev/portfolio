import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const lock: { packages: Record<string, { version?: string }> } = JSON.parse(
  readFileSync(fileURLToPath(new URL("package-lock.json", import.meta.url)), "utf8"),
);

/** Menor versão aceita em cada linha que tinha falha conhecida: a que corrigiu o lock. */
const patched: [name: string, line: string, minimum: string][] = [
  ["cross-spawn", "7.", "7.1.2"],
  ["brace-expansion", "1.", "1.1.22"],
  ["js-yaml", "4.", "4.3.3"],
  ["fflate", "0.4.", "0.4.9"],
  ["semver", "6.", "6.3.2"],
  ["@sanity/runtime-cli", "17.", "17.30.2"],
  ["@sanity/blueprints-parser", "0.5.", "0.5.2"],
];

/** Libs que a correção não pode levar de volta a uma versão anterior. */
const floors: [name: string, minimum: string][] = [
  ["sanity", "7.1.0"],
  ["next-sanity", "13.6.1"],
  ["@sanity/code-input", "8.0.4"],
];

function installedVersions(name: string): string[] {
  return Object.entries(lock.packages)
    .filter(([path]) => path.endsWith(`node_modules/${name}`))
    .map(([, entry]) => entry.version ?? "");
}

function isBelow(version: string, minimum: string): boolean {
  return version.localeCompare(minimum, "en", { numeric: true }) < 0;
}

describe("package-lock.json", () => {
  it.each(patched)("não tem %s da linha %s abaixo da versão corrigida", (name, line, minimum) => {
    const outdated = installedVersions(name).filter(
      (version) => version.startsWith(line) && isBelow(version, minimum),
    );

    expect(outdated).toEqual([]);
  });

  it.each(floors)("não volta a versão de %s", (name, minimum) => {
    const versions = installedVersions(name);

    expect(versions).not.toEqual([]);
    expect(versions.filter((version) => isBelow(version, minimum))).toEqual([]);
  });
});
