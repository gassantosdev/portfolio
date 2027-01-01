import { expect, test, type Locator, type Page } from "@playwright/test";

const blocks = (page: Page) => page.locator("[data-reveal]");
const serviceItems = (page: Page) =>
  page.getByRole("region", { name: "Sinais de que a operação cresceu" }).getByRole("listitem");
const contact = (page: Page) => page.locator("#contato");

const jumpTo = (target: Locator) =>
  target.evaluate((element) => element.scrollIntoView({ behavior: "instant", block: "center" }));

const jumpToTop = (page: Page) => page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

const opacities = (page: Page) =>
  blocks(page).evaluateAll((elements) => [...new Set(elements.map((element) => getComputedStyle(element).opacity))]);

test("um bloco abaixo da tela surge ao rolar até ele e não repete", async ({ page }) => {
  await page.goto("/");
  const last = serviceItems(page).last();

  await expect(last).toHaveCSS("opacity", "0");
  await expect(last).toHaveCSS("translate", "0px 12px");

  await jumpTo(last);

  await expect(last).toHaveCSS("transition-duration", "0.4s, 0.4s");
  await expect(last).toHaveCSS("opacity", "1");
  await expect(last).toHaveCSS("translate", "none");

  await jumpToTop(page);
  await expect(last).not.toBeInViewport();

  await expect(last).toHaveCSS("opacity", "1");
});

test("o que já está na tela não é escondido", async ({ page }) => {
  await page.goto("/competencias");
  await expect(contact(page)).toHaveCSS("opacity", "0");

  const hiddenOnScreen = await blocks(page).evaluateAll((elements) =>
    elements.filter(
      (element) =>
        element.getBoundingClientRect().top < window.innerHeight - 12 && getComputedStyle(element).opacity !== "1",
    ).length,
  );

  expect(hiddenOnScreen).toBe(0);
});

test("do quinto item em diante, o atraso para em 240 ms", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const phases = page.locator("ol > li[data-reveal]");
  await expect(phases).toHaveCount(6);
  await expect(phases.first()).toHaveCSS("opacity", "0");

  // Uma janela mais alta que a página faz os seis entrarem juntos.
  await page.setViewportSize({ width: 1280, height: 6000 });

  for (const [index, delay] of [/^0\.18s/, /^0\.24s/, /^0\.24s/].entries()) {
    await expect(phases.nth(index + 3)).toHaveCSS("transition-delay", delay);
  }
});

test("itens da mesma lista entram com 60 ms entre si", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/servicos");
  const steps = page.locator("ol > li[data-reveal]");
  await expect(steps.first()).toHaveCSS("opacity", "0");

  await jumpTo(page.locator("ol:has(> li[data-reveal])"));

  // O navegador pode repetir o valor, um para a opacidade e outro para o deslocamento.
  for (const [index, delay] of [/^0s/, /^0\.06s/, /^0\.12s/, /^0\.18s/].entries()) {
    await expect(steps.nth(index)).toHaveCSS("transition-delay", delay);
  }
});

for (const { path, selector } of [
  { path: "/", selector: "main h2[data-reveal]" },
  { path: "/", selector: "main li[data-reveal]" },
  { path: "/servicos", selector: "main h2[data-reveal]" },
  { path: "/servicos", selector: "main dl > [data-reveal]" },
  { path: "/servicos", selector: "main ol > li[data-reveal]" },
  { path: "/servicos", selector: "main details[data-reveal]" },
  { path: "/competencias", selector: "main h2[data-reveal]" },
  { path: "/competencias", selector: "main div[data-reveal] > h3" },
  { path: "/sobre", selector: "main h2[data-reveal]" },
  { path: "/sobre", selector: "main li[data-reveal]" },
  { path: "/blog", selector: "#contato[data-reveal]" },
]) {
  test(`${path} tem o efeito em ${selector}, e não no título nem no rodapé`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator(selector).first()).toBeAttached();
    await expect(contact(page)).toHaveAttribute("data-reveal");
    await expect(page.locator("h1[data-reveal], [data-reveal] h1, header [data-reveal]")).toHaveCount(0);
    await expect(page.locator("#inicio [data-reveal], footer [data-reveal]")).toHaveCount(0);
  });
}

for (const path of ["/privacidade", "/blog/artigo-ficticio", "/nao-existe"]) {
  test(`${path} não tem o efeito no conteúdo`, async ({ page }) => {
    await page.goto(path);

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("main [data-reveal], footer [data-reveal]")).toHaveCount(0);
  });
}

test("o admin não tem o efeito", async ({ page }) => {
  await page.goto("/blog/admin");

  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(blocks(page)).toHaveCount(0);
});

test("trocar de página pelo menu aplica o efeito na página nova", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(contact(page)).toHaveCSS("opacity", "0");

  await page.locator("header").getByRole("link", { name: "Serviços" }).click();
  await expect(page).toHaveURL(/\/servicos$/);
  const step = page.locator("ol > li[data-reveal]").first();

  await expect(step).toHaveCSS("opacity", "0");
  await jumpTo(step);
  await expect(step).toHaveCSS("opacity", "1");
});

test("o foco em um link de bloco escondido mostra o bloco na hora", async ({ page }) => {
  await page.goto("/");
  const last = serviceItems(page).last();
  await expect(last).toHaveCSS("opacity", "0");

  const opacity = await last.getByRole("link").evaluate((link) => {
    link.focus({ preventScroll: true });
    return getComputedStyle(link.closest("li")!).opacity;
  });

  expect(opacity).toBe("1");
});

test("/#contato mostra o formulário", async ({ page }) => {
  await page.goto("/#contato");

  await expect(contact(page).locator("form")).toBeInViewport();
  await expect(contact(page)).toHaveCSS("opacity", "1");
});

test("o botão da hero mostra o contato na hora, sem transição", async ({ page }) => {
  await page.goto("/");
  await expect(contact(page)).toHaveCSS("opacity", "0");

  // Clique e leitura no mesmo passo: com transição, a opacidade ainda estaria em 0.
  const link = page.getByRole("link", { name: "Falar sobre um projeto" });
  const opacity = await link.evaluate((element: HTMLElement) => {
    element.click();
    return getComputedStyle(document.getElementById("contato")!).opacity;
  });

  expect(opacity).toBe("1");
  await expect(page).toHaveURL(/#contato$/);
  await expect(contact(page).locator("form")).toBeInViewport();
});

test("a âncora do rodapé na mesma página mostra o bloco na hora, sem transição", async ({ page }) => {
  await page.goto("/servicos");
  await expect(page.locator("#ia-aplicada")).toHaveCSS("opacity", "0");

  // Clique e leitura no mesmo passo: com transição, a opacidade ainda estaria em 0.
  const link = page.locator('footer a[href="/servicos#ia-aplicada"]');
  const opacity = await link.evaluate((element: HTMLElement) => {
    element.click();
    return getComputedStyle(document.getElementById("ia-aplicada")!).opacity;
  });

  expect(opacity).toBe("1");
  await expect(page).toHaveURL(/#ia-aplicada$/);
  await expect(page.locator("#ia-aplicada")).toBeInViewport();
});

test("na impressão, os blocos aparecem",async ({ page }) => {
  await page.goto("/");
  await expect(contact(page)).toHaveCSS("opacity", "0");

  await page.emulateMedia({ media: "print" });

  expect(await opacities(page)).toEqual(["1"]);
});

test("com movimento reduzido, tudo fica visível desde o início", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(contact(page)).toHaveAttribute("data-reveal-state", "wait");

  expect(await opacities(page)).toEqual(["1"]);
});

test("sem IntersectionObserver, tudo fica visível", async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as { IntersectionObserver?: unknown }).IntersectionObserver;
  });
  await page.goto("/servicos");
  // O botão de tema responde: a página já está interativa.
  await expect(async () => {
    await page.getByRole("button", { name: /tema/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark", { timeout: 1_000 });
  }).toPass();

  expect(await opacities(page)).toEqual(["1"]);
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("tudo fica visível", async ({ page }) => {
    await page.goto("/");

    expect(await opacities(page)).toEqual(["1"]);
  });
});
