import { expect, test } from "@playwright/test";

test("o início mostra as seções na ordem e sem artigos quando não há leitura", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("main").getByRole("heading", { level: 2 })).toHaveText([
    "Sinais de que a operação cresceu",
    "Do problema de negócio à produção",
  ]);
  // Sem projetos publicados, a faixa não existe.
  await expect(page.getByRole("link", { name: "Ver os projetos em detalhe" })).toHaveCount(0);
  // O contato vem do layout, depois do conteúdo.
  await expect(page.getByRole("heading", { level: 2, name: "O que está travando a sua operação?" })).toBeVisible();
});

for (const anchor of ["expertise", "experiencia"]) {
  test(`/#${anchor} abre o topo da página`, async ({ page }) => {
    await page.goto(`/#${anchor}`);

    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
}

test("/#contato leva ao contato", async ({ page }) => {
  await page.goto("/#contato");

  await expect(page.getByRole("heading", { name: "O que está travando a sua operação?" })).toBeInViewport();
});

// Medidas do design: o nome parte de 220 px, o texto de 480 px, e a sobra se divide em 1:3.
for (const { width, name, text } of [
  { width: 1024, name: 260, text: 600 },
  { width: 1280, name: 274, text: 642 },
]) {
  test(`em ${width} px, as colunas das fases têm as medidas do design`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");

    const phase = page.getByRole("listitem").filter({ hasText: "Discovery" });
    const nameBox = await phase.getByRole("heading", { level: 3 }).boundingBox();
    // O texto é o bloco que acompanha o nome.
    const textBox = await phase.locator("h3 + div").boundingBox();

    expect(nameBox?.width).toBeCloseTo(name, 0);
    expect(textBox?.width).toBeCloseTo(text, 0);
  });
}

for (const width of [320, 360, 1024, 1280]) {
  test(`em ${width} px, os nomes das fases cabem na coluna`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");

    const broken = await page
      .getByRole("list")
      .filter({ hasText: "Discovery" })
      .getByRole("heading", { level: 3 })
      .evaluateAll((headings) =>
        headings
          // Mais de uma linha de texto quer dizer que o nome foi partido ao meio. A altura da
          // caixa não serve: em duas colunas, ela acompanha a do texto ao lado.
          .filter((heading) => {
            const range = document.createRange();
            range.selectNodeContents(heading);
            return range.getClientRects().length > 1;
          })
          .map((heading) => heading.textContent),
      );

    expect(broken).toEqual([]);
  });
}
