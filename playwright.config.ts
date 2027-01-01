import { defineConfig } from "@playwright/test";

const port = 3100;
const baseURL = `http://localhost:${port}`;

// Vazio desliga a integração. Definir a variável aqui, mesmo vazia, impede que o
// Next a preencha com o valor de um arquivo .env local.
const disabledIntegrations = Object.fromEntries(
  [
    "NEXT_PUBLIC_SANITY_DATASET",
    "SANITY_REVALIDATE_SECRET",
    "DATABASE_URL",
    "RESEND_API_KEY",
    "MODERATION_EMAIL",
    "EMAIL_FROM",
    "NEXT_PUBLIC_SITE_URL",
    "COMMENT_HOURLY_LIMIT",
    "NEXT_PUBLIC_POSTHOG_KEY",
    "NEXT_PUBLIC_POSTHOG_HOST",
    "AUTH_URL",
    "NEXTAUTH_URL",
  ].map((name) => [name, ""]),
);

const fakeSecrets = {
  AUTH_SECRET: "segredo-ficticio-de-teste-com-32-caracteres",
  AUTH_GITHUB_ID: "id-ficticio",
  AUTH_GITHUB_SECRET: "segredo-ficticio",
  ALLOWED_GITHUB_ID: "1",
  MODERATION_ACTION_SECRET: "segredo-ficticio-de-moderacao",
  IP_HASH_SALT: "sal-ficticio",
};

// O Sanity do e2e é fictício: o `--import` responde no servidor, sem sair para a rede.
const fakeSanity = {
  NEXT_PUBLIC_SANITY_PROJECT_ID: "projeto-ficticio",
  NODE_OPTIONS: `--import ${new URL("e2e/support/fake-sanity.mjs", `file://${__dirname}/`).href}`,
};

/** O navegador só alcança o próprio site. */
export const offlineBrowserArg = "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost";

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e-spec.ts",
  fullyParallel: true,
  forbidOnly: true,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    // Sem WebGL: desenhado por software, o 3D da hero atrasaria os outros testes. O dele liga de volta.
    launchOptions: { args: [offlineBrowserArg, "--disable-3d-apis"] },
  },
  projects: [
    {
      name: "celular",
      use: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true },
    },
    { name: "computador", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${port}`,
    // Só a conferência do servidor usa o IPv6: no WSL2 com rede espelhada, 127.0.0.1
    // não recusa uma porta fechada, e cada execução esperava uns 130 s para começar.
    url: `http://[::1]:${port}`,
    // Um servidor já aberto pode estar com as chaves reais.
    reuseExistingServer: false,
    timeout: 300_000,
    env: { ...disabledIntegrations, ...fakeSecrets, ...fakeSanity, NEXT_TELEMETRY_DISABLED: "1" },
  },
});
