import { codeInput } from "@sanity/code-input";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { sanityDataset, sanityProjectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";

export default defineConfig({
  name: "default",
  title: "Gleydson Santos — Blog",
  projectId: sanityProjectId || "missing-project-id",
  dataset: sanityDataset,
  basePath: "/blog/admin/studio",
  plugins: [structureTool(), codeInput()],
  schema: { types: schemaTypes },
});