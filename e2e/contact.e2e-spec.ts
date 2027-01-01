import { expect, test } from "@playwright/test";

// No e2e não há banco nem e-mail: o envio termina em falha, sem sair para a rede.
test("o contato é escolhido, preenchido e enviado só pelo teclado", async ({ page }) => {
  await page.goto("/");
  const contact = page.locator("#contato");
  const system = contact.getByRole("radio", { name: "Sistema sob medida" });
  const integration = contact.getByRole("radio", { name: "Integração" });
  const message = contact.getByLabel("Sua mensagem");

  // Antes de a página ficar interativa a tecla não preenche; por isso a nova tentativa.
  await expect(async () => {
    await system.focus();
    await page.keyboard.press("Space");
    await expect(message).toHaveValue(/sistema sob medida/, { timeout: 1_000 });
  }).toPass();
  await page.keyboard.press("ArrowRight");
  await expect(integration).toBeChecked();
  await expect(message).toHaveValue(/integração de sistemas/);

  await page.keyboard.press("Tab");
  await expect(message).toBeFocused();
  await page.keyboard.press("Control+End");
  await page.keyboard.type("ERP e loja");
  await page.keyboard.press("Tab");
  await page.keyboard.type("visitante@example.com");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(contact.getByRole("button", { name: "Enviar mensagem" })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(contact.getByRole("alert")).toContainText("Não foi possível enviar a mensagem.");
  await expect(integration).toBeChecked();
  await expect(message).toHaveValue(/ERP e loja$/);
});
