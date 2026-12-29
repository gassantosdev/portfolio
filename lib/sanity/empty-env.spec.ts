import { beforeEach, describe, expect, it, vi } from "vitest";

type CliConfig = { api: { projectId: string; dataset: string } };
type StudioConfig = { projectId: string; dataset: string };

vi.mock("sanity", () => ({ defineConfig: (config: unknown) => config }));
vi.mock("sanity/cli", () => ({ defineCliConfig: (config: unknown) => config }));
vi.mock("sanity/structure", () => ({ structureTool: () => ({}) }));
vi.mock("@sanity/vision", () => ({ visionTool: () => ({}) }));
vi.mock("@sanity/code-input", () => ({ codeInput: () => ({}) }));
vi.mock("@/sanity/schemaTypes", () => ({ schemaTypes: [] }));

describe("Sanity com variáveis vazias", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "");
    vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "");
  });

  it("cria o cliente sem erro e as leituras devolvem vazio", async () => {
    const { client } = await import("@/lib/sanity/client");
    const reads = await import("@/lib/sanity/fetch");

    expect(client.config()).toMatchObject({ projectId: "placeholder", dataset: "production" });
    expect((await reads.getPostsPage({})).posts).toEqual([]);
    expect(await reads.getPostBySlug("um-post")).toBeNull();
    expect(await reads.getPostSlugs()).toEqual([]);
  });

  it("o Studio usa os valores padrão", async () => {
    const studio = (await import("@/sanity.config")).default as unknown as StudioConfig;

    expect(studio).toMatchObject({ projectId: "missing-project-id", dataset: "production" });
  });

  it("a CLI usa os valores padrão", async () => {
    const cli = (await import("@/sanity.cli")).default as unknown as CliConfig;

    expect(cli.api).toEqual({ projectId: "missing-project-id", dataset: "production" });
  });
});
