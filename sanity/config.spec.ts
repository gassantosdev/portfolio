import { describe, expect, it, vi } from "vitest";
import config from "@/sanity.config";

vi.mock("sanity", () => ({ defineConfig: (value: unknown) => value }));
vi.mock("sanity/structure", () => ({ structureTool: () => "structure" }));
vi.mock("@sanity/code-input", () => ({ codeInput: () => "code-input" }));
vi.mock("@/sanity/schemaTypes", () => ({ schemaTypes: [] }));

describe("configuração do Studio", () => {
  it("usa só a estrutura e o bloco de código, no endereço do admin", () => {
    expect(config.plugins).toEqual(["structure", "code-input"]);
    expect(config.basePath).toBe("/blog/admin/studio");
  });
});
