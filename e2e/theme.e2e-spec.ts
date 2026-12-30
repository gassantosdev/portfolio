import { expect, test, type Page } from "@playwright/test";
import { findSeriousViolations } from "./support/a11y";

const themes = {
  light: "rgb(255, 255, 255)",
  dark: "rgb(10, 16, 48)",
};

/** Sem os scripts do app, só o script inline roda: o React nunca carrega. */
async function blockAppScripts(page: Page) {
  await page.route("**/_next/**/*.js*", (route) => route.abort());
}

async function storeTheme(page: Page, value: string) {
  await page.addInitScript((stored) => window.localStorage.setItem("theme", stored), value);
}

async function expectTheme(page: Page, theme: keyof typeof themes) {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  await expect(page.locator("body")).toHaveCSS("background-color", themes[theme]);
}

for (const system of ["light", "dark"] as const) {
  const stored = system === "light" ? "dark" : "light";

  test.describe(`sistema no tema ${system === "light" ? "claro" : "escuro"}`, () => {
    test.use({ colorScheme: system });

    test("sem escolha guardada, segue o sistema antes de o React carregar", async ({ page }) => {
      await blockAppScripts(page);
      await page.goto("/");

      await expectTheme(page, system);
    });

    test("a escolha guardada vale antes de o React carregar", async ({ page }) => {
      await blockAppScripts(page);
      await storeTheme(page, stored);
      await page.goto("/");

      await expectTheme(page, stored);
    });

    test("valor guardado inválido segue o sistema, sem erro", async ({ page }) => {
      const errors: Error[] = [];
      page.on("pageerror", (error) => errors.push(error));
      await storeTheme(page, "roxo");
      await page.goto("/");

      await expectTheme(page, system);
      expect(errors).toEqual([]);
    });

    test("armazenamento bloqueado segue o sistema, sem erro", async ({ page }) => {
      const errors: Error[] = [];
      page.on("pageerror", (error) => errors.push(error));
      await page.addInitScript(() => {
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new DOMException("bloqueado", "SecurityError");
          },
        });
      });
      await page.goto("/");

      await expectTheme(page, system);
      await page.getByRole("button", { name: /Mudar para o tema/ }).click();
      await expectTheme(page, stored);
      expect(errors).toEqual([]);
    });

    test("sem escolha guardada, acompanha a troca do sistema", async ({ page }) => {
      await page.goto("/");
      await expectTheme(page, system);

      await page.emulateMedia({ colorScheme: stored });

      await expectTheme(page, stored);
    });
  });
}

test("o botão alterna o tema e a escolha continua depois de recarregar", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const toDark = page.getByRole("button", { name: "Mudar para o tema escuro" });
  const toLight = page.getByRole("button", { name: "Mudar para o tema claro" });

  // Antes de a página ficar interativa o clique se perde; por isso a nova tentativa.
  await expect(async () => {
    if (await toDark.isVisible()) await toDark.click();
    await expect(toLight).toBeVisible({ timeout: 1_000 });
  }).toPass();
  await expectTheme(page, "dark");

  await page.reload();

  await expectTheme(page, "dark");
  await expect(toLight).toBeVisible();
});

for (const theme of ["light", "dark"] as const) {
  for (const path of ["/", "/blog", "/blog/admin"]) {
    test(`${path} no tema ${theme} não tem violação séria`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto(path);
      await expectTheme(page, theme);

      expect(await findSeriousViolations(page)).toEqual([]);
    });
  }
}
