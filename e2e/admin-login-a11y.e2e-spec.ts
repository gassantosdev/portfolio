import { expect, test } from "@playwright/test";
import { findSeriousViolations } from "./support/a11y";

// Violações que já existem hoje, uma por linha. Não acrescente: corrija a página.
const knownViolations: string[] = [];

test.beforeEach(async ({ page }) => {
  await page.goto("/blog/admin");
  await expect(page.getByRole("button", { name: "Entrar com GitHub" })).toBeVisible();
});

test("o login do admin não tem violação séria nova", async ({ page }) => {
  const violations = await findSeriousViolations(page);

  expect(violations.filter((violation) => !knownViolations.includes(violation))).toEqual([]);
});

test("o apoio de acessibilidade aponta uma violação séria introduzida", async ({ page }) => {
  await page.evaluate(() => {
    const image = document.createElement("img");
    image.src = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
    document.body.append(image);
  });

  const violations = await findSeriousViolations(page);

  expect(violations).toContain("image-alt: img");
});
