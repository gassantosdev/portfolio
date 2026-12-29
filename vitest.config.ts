import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  // Os testes não leem arquivos .env: cada um define as variáveis que usa.
  envDir: false,
  // O tsconfig preserva o JSX para o Next; nos testes, ele é transformado aqui.
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    exclude: [...configDefaults.exclude, "e2e/**", ".next/**"],
    unstubEnvs: true,
    // Só os testes de componentes (.tsx) precisam de DOM.
    projects: [
      { extends: true, test: { name: "node", include: ["**/*.spec.ts"], environment: "node" } },
      { extends: true, test: { name: "dom", include: ["**/*.spec.tsx"], environment: "jsdom" } },
    ],
  },
});
