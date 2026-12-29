import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  // Os testes não leem arquivos .env: cada um define as variáveis que usa.
  envDir: false,
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    exclude: [...configDefaults.exclude, "e2e/**", ".next/**"],
    unstubEnvs: true,
    // Só os testes de componentes (.tsx) precisam de DOM.
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          include: ["**/*.spec.ts"],
          exclude: [...configDefaults.exclude, "e2e/**", ".next/**", "**/*.rsc.spec.ts"],
          environment: "node",
        },
      },
      // As libs do Sanity resolvem como no servidor do Next, que usa o fetch global.
      {
        extends: true,
        ssr: { resolve: { conditions: ["react-server"] } },
        test: {
          name: "rsc",
          include: ["**/*.rsc.spec.ts"],
          environment: "node",
          server: { deps: { inline: ["next-sanity", "@sanity/client", "get-it"] } },
        },
      },
      { extends: true, test: { name: "dom", include: ["**/*.spec.tsx"], environment: "jsdom" } },
    ],
  },
});
