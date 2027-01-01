import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { maxAlpha, maxContrast } from "./support/mesh";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FooterColumn } from "@/components/layout/FooterColumn";

const paths = ["/", "/blog"];

for (const path of paths) {
  test(`${path} termina com o contato e o rodapé`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator("#contato")).toHaveCount(1);
    await expect(page.getByRole("heading", { name: "O que está travando a sua operação?" })).toBeVisible();
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    // Sem Sanity no e2e, o bloco dos artigos não aparece.
    await expect(page.getByRole("heading", { name: "Artigos recentes" })).toHaveCount(0);
  });
}

test("/blog/admin não mostra o contato nem o rodapé", async ({ page }) => {
  await page.goto("/blog/admin");

  await expect(page.locator("#contato")).toHaveCount(0);
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
});

for (const width of [320, 360, 1280]) {
  test(`em ${width} px, o fim da página cabe na tela e os alvos têm 44 px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/blog");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const targets = page.locator("#contato, footer").locator("a, button");
    for (const target of await targets.all()) {
      const box = await target.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }

    const columns = page.getByRole("navigation", { name: "Rodapé" }).locator(":scope > div");
    const lefts = await columns.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().left));
    // No celular as colunas empilham; na tela larga ficam lado a lado.
    expect(new Set(lefts).size).toBe(width < 640 ? 1 : lefts.length);
  });
}

test('"Voltar ao topo" leva ao cabeçalho', async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Voltar ao topo" }).click();

  await expect(page).toHaveURL("/#topo");
  await expect(page.getByRole("banner")).toBeInViewport();
});

test("copiar o e-mail avisa o resultado", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");

  // Antes de a página ficar interativa o clique se perde; por isso a nova tentativa.
  await expect(async () => {
    await page.getByRole("button", { name: "Copiar e-mail" }).click();
    // O formulário vem antes e tem o próprio aviso: o da cópia é o último.
    await expect(page.locator("#contato").getByRole("status").last()).toHaveText("E-mail copiado", { timeout: 1_000 });
  }).toPass();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("gassantos.dev@gmail.com");
});

for (const width of [320, 640, 1280]) {
  test(`em ${width} px, o aviso de cópia aparece logo abaixo do e-mail, sem mover os links`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    const contact = page.locator("#contato");
    const email = contact.getByRole("link", { name: "gassantos.dev@gmail.com" });
    // Distâncias dentro da seção: a rolagem até o botão não as altera. As duas caixas são lidas
    // juntas, porque a seção ainda pode estar subindo ao surgir.
    const linkOffset = () =>
      contact.evaluate((section) => {
        const outer = section.getBoundingClientRect();
        const link = section.querySelector('a[href*="linkedin"]')!.getBoundingClientRect();
        return [link.x - outer.x, link.y - outer.y].map(Math.round);
      });
    const before = await linkOffset();

    const notice = contact.getByRole("status").last();
    await expect(async () => {
      await contact.getByRole("button", { name: "Copiar e-mail" }).click();
      await expect(notice).toHaveText("E-mail copiado", { timeout: 1_000 });
    }).toPass();

    const boxes = await contact.evaluate((section) => {
      const box = (element: Element) => element.getBoundingClientRect().toJSON() as DOMRect;
      return {
        notice: box([...section.querySelectorAll('[role="status"]')].at(-1)!),
        email: box(section.querySelector('a[href^="mailto:"]')!),
        linkedIn: box(section.querySelector('a[href*="linkedin"]')!),
      };
    });
    expect(boxes.notice.top).toBeGreaterThanOrEqual(boxes.email.bottom);
    expect(boxes.notice.top - boxes.email.bottom).toBeLessThanOrEqual(12);
    expect(boxes.notice.left).toBeLessThan(boxes.email.right);
    const isOverLink =
      boxes.notice.bottom > boxes.linkedIn.top && boxes.notice.right > boxes.linkedIn.left &&
      boxes.notice.top < boxes.linkedIn.bottom;
    expect(isOverLink).toBe(false);
    expect(await linkOffset()).toEqual(before);
    await expect(email).toBeVisible();
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`cabeçalho, contato e rodapé no tema ${theme} não têm violação séria`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/");

    const { violations } = await new AxeBuilder({ page })
      .include("header")
      .include("#contato")
      .include("footer")
      .analyze();

    expect(violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`no tema ${theme}, a malha do rodapé sobe da base até 65% da altura`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/");
    // A captura de um rodapé mais alto que a tela pegaria o cabeçalho flutuante por cima.
    await page.addStyleTag({ content: "header { display: none }" });
    const footer = page.getByRole("contentinfo");
    const mesh = footer.locator("canvas");
    await mesh.scrollIntoViewIfNeeded();
    await expect.poll(() => maxAlpha(mesh)).toBeGreaterThan(0);

    const [outer, inner] = [(await footer.boundingBox())!, (await mesh.boundingBox())!];
    expect(inner.width).toBeCloseTo(outer.width, 0);
    expect(inner.height).toBeCloseTo(outer.height * 0.65, 0);
    expect(inner.y + inner.height).toBeCloseTo(outer.y + outer.height, 0);

    // A margem esquerda, onde não há texto. As frações são da altura, de cima para baixo.
    const contrast = (from: number, to: number) =>
      maxContrast(footer, "footer", ({ x, y, height }) => ({ x, y: y + height * from, width: 20, height: height * (to - from) }));
    const [top, limit, middle, base] = [
      await contrast(0, 0.34),
      await contrast(0.4, 0.47),
      await contrast(0.65, 0.72),
      await contrast(0.93, 1),
    ];
    expect(top).toBe(0);
    expect(limit).toBeGreaterThanOrEqual(1);
    expect(middle).toBeGreaterThan(limit);
    expect(base).toBeGreaterThan(middle);
  });
}

test("o título longo de um artigo fica em uma linha, com reticências", async ({ page }) => {
  // O Sanity fictício não devolve lista: a coluna é inserida na página já carregada.
  const title = "Um título fictício bem comprido ".repeat(8).trim();
  const column = renderToStaticMarkup(
    createElement(FooterColumn, {
      title: "Artigos recentes",
      links: [{ label: title, href: "https://exemplo.test/artigo" }],
      isSingleLine: true,
    }),
  );
  await page.goto("/");
  await page.getByRole("navigation", { name: "Rodapé" }).evaluate((nav, html) => nav.insertAdjacentHTML("beforeend", html), column);

  const link = page.getByRole("contentinfo").getByRole("link", { name: title });
  await expect(link).toHaveAttribute("title", title);
  expect((await link.boundingBox())!.height).toBe(44);
  expect(await link.locator("span").evaluate((text) => text.scrollWidth > text.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
