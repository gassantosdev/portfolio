import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Cor computada de um token, para comparar com o que o navegador desenha. */
const tokenColor = (page: Page, token: string) =>
  page.locator("#contato").evaluate((section, name) => {
    const probe = document.createElement("i");
    probe.style.backgroundColor = `var(${name})`;
    section.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  }, token);

for (const width of [360, 1024, 1920]) {
  test(`em ${width} px, a faixa de contato vai de ponta a ponta e encosta no rodapé`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const band = page.locator("#contato");
    await band.scrollIntoViewIfNeeded();
    // Só depois de surgir a seção está no lugar definitivo.
    await expect(band).toHaveCSS("translate", "none");

    await expect(band).toHaveCSS("background-color", await tokenColor(page, "--color-bg-secondary"));
    await expect(band).toHaveCSS("border-radius", "0px");
    const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
    const outer = (await band.boundingBox())!;
    const mesh = (await band.locator("canvas").boundingBox())!;
    const footer = (await page.getByRole("contentinfo").boundingBox())!;

    expect(outer.x).toBe(0);
    expect(outer.width).toBe(pageWidth);
    expect(mesh.width).toBeCloseTo(outer.width, 0);
    expect(mesh.height).toBeCloseTo(outer.height, 0);
    expect(footer.y).toBeCloseTo(outer.y + outer.height, 0);

    // O clique de teste falha se a malha, ou outra coisa, estiver por cima do alvo.
    for (const name of ["gassantos.dev@gmail.com", "LinkedIn", "GitHub", "Aviso de privacidade"]) {
      await band.getByRole("link", { name }).click({ trial: true });
    }
    await band.getByRole("button", { name: "Copiar e-mail" }).click({ trial: true });
  });
}

for (const width of [320, 360, 1024, 1920]) {
  test(`em ${width} px, o título e o formulário seguem as margens do cabeçalho`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const contact = page.locator("#contato");

    // A borda do conteúdo do cabeçalho: a caixa menos os 24 px de cada lado.
    const margins = await page.locator("header > div").evaluate((row) => {
      const { left, right } = row.getBoundingClientRect();
      return { left: left + 24, right: right - 24 };
    });
    const title = (await contact.getByRole("heading", { level: 2 }).boundingBox())!;
    const form = (await contact.locator("form").boundingBox())!;

    expect(title.x).toBeCloseTo(margins.left, 0);
    if (width < 1024) {
      expect(margins.left).toBe(24);
      expect(form.x).toBeCloseTo(margins.left, 0);
    }
    expect(form.x + form.width).toBeCloseTo(margins.right, 0);
  });
}

for (const width of [360, 1024, 1920]) {
  test(`em ${width} px, LinkedIn e GitHub ficam juntos, na linha abaixo do e-mail`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const contact = page.locator("#contato");

    // As caixas são lidas juntas, porque a seção ainda pode estar subindo ao surgir.
    const boxes = await contact.evaluate((section) => {
      const box = (selector: string) => section.querySelector(selector)!.getBoundingClientRect().toJSON() as DOMRect;
      return {
        email: box('a[href^="mailto:"]'),
        linkedIn: box('a[href*="linkedin"]'),
        gitHub: box('a[href*="github"]'),
      };
    });

    expect(boxes.linkedIn.top).toBeGreaterThanOrEqual(boxes.email.bottom);
    expect(boxes.gitHub.top).toBe(boxes.linkedIn.top);
  });
}

test("o botão de envio é o único destaque laranja", async ({ page }) => {
  await page.goto("/");
  const action = await tokenColor(page, "--color-action");

  const highlighted = await page.locator("#contato").evaluate(
    (section, color) =>
      [...section.querySelectorAll("*")]
        .filter((element) => getComputedStyle(element).backgroundColor === color)
        .map((element) => element.textContent),
    action,
  );

  expect(highlighted).toEqual(["Enviar mensagem"]);
});

for (const width of [320, 360, 1024]) {
  test(`em ${width} px, o contato cabe na tela, na ordem, e os alvos têm 44 px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    const contact = page.locator("#contato");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    // Nas opções, o alvo é o rótulo inteiro, não o botão de opção.
    const targets = contact.locator("a, button, label:has(input), textarea, input[type=email], #contact-name");
    for (const target of await targets.all()) {
      const box = (await target.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }

    // O endereço fica em uma linha só, sem quebrar no meio do domínio.
    const email = (await contact.getByRole("link", { name: "gassantos.dev@gmail.com" }).boundingBox())!;
    expect(email.height).toBe(48);

    const title = (await contact.getByRole("heading", { level: 2 }).boundingBox())!;
    const links = (await contact.getByRole("link", { name: "LinkedIn" }).boundingBox())!;
    const form = [
      (await contact.getByRole("group").boundingBox())!,
      (await contact.getByLabel("Sua mensagem").boundingBox())!,
      (await contact.getByLabel("Seu e-mail").boundingBox())!,
      (await contact.getByLabel("Seu nome").boundingBox())!,
      (await contact.getByRole("button", { name: "Enviar mensagem" }).boundingBox())!,
    ];
    const [options, submit] = [form[0], form[4]];
    const tops = form.map((box) => box.y);
    expect(tops).toEqual([...tops].sort((a, b) => a - b));

    if (width < 1024) {
      expect(title.y + title.height).toBeLessThan(options.y);
      expect(links.y).toBeGreaterThan(submit.y + submit.height);
    } else {
      expect(title.x + title.width).toBeLessThanOrEqual(options.x);
      expect(links.x + links.width).toBeLessThanOrEqual(options.x);
      expect(links.y).toBeGreaterThan(title.y + title.height);
    }
  });

  for (const theme of ["light", "dark"] as const) {
    test(`em ${width} px, o contato no tema ${theme} não tem violação séria`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/");

      const { violations } = await new AxeBuilder({ page }).include("#contato").analyze();

      expect(violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
    });
  }
}

test("com movimento reduzido, a malha do contato fica parada", async ({ page }) => {
  // Tela larga: sem a preferência, a malha se moveria.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const mesh = page.locator("#contato canvas");
  await mesh.scrollIntoViewIfNeeded();
  const frame = () => mesh.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const blank = await mesh.evaluate((canvas: HTMLCanvasElement) => {
    const empty = document.createElement("canvas");
    empty.width = canvas.width;
    empty.height = canvas.height;
    return empty.toDataURL();
  });
  await expect.poll(frame).not.toBe(blank);

  const first = await frame();
  await page.waitForTimeout(500);

  expect(await frame()).toBe(first);
});
