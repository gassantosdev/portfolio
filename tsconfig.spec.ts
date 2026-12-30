import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL(".", import.meta.url));

function compilerOptions() {
  const { config } = ts.readConfigFile(`${root}/tsconfig.json`, ts.sys.readFile);
  return ts.parseJsonConfigFileContent(config, ts.sys, root).options;
}

describe("tsconfig", () => {
  it("mantém o modo estrito ligado, sem desligar nenhuma parte dele", () => {
    const options = compilerOptions();

    expect(options.strict).toBe(true);
    expect([
      options.noImplicitAny,
      options.noImplicitThis,
      options.strictNullChecks,
      options.strictFunctionTypes,
      options.strictBindCallApply,
      options.strictPropertyInitialization,
      options.strictBuiltinIteratorReturn,
      options.useUnknownInCatchVariables,
    ]).not.toContain(false);
  });

  it("não silencia avisos de depreciação do compilador", () => {
    expect(compilerOptions().ignoreDeprecations).toBeUndefined();
  });
});
