import { expect, test } from "@playwright/test";

const site = "https://gsantos.dev.br";
const pages = [
  { path: "/", title: "Gleydson Santos | Sistemas, integrações e IA para empresas", types: ["WebSite", "Person", "Organization"] },
  { path: "/servicos", title: "Sistemas sob medida, integrações e IA | Gleydson Santos", types: ["Service", "Service", "Service", "Service", "FAQPage"] },
  { path: "/competencias", title: "Backend, arquitetura e IA | Gleydson Santos", types: [] },
  { path: "/sobre", title: "Sobre Gleydson Santos, desenvolvedor de software", types: ["WebSite", "Person", "Organization"] },
  { path: "/privacidade", title: "Privacidade | Gleydson Santos", types: [] },
  { path: "/blog", title: "Blog de engenharia de software e IA | Gleydson Santos", types: [] },
];

for (const { path, title, types } of pages) {
  test(`${path} se apresenta com título, endereço e dados próprios`, async ({ page }) => {
    await page.goto(path);
    const url = path === "/" ? site : `${site}${path}`;
    const content = (selector: string) => page.locator(selector).getAttribute("content");

    await expect(page).toHaveTitle(title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
    expect(await content('meta[property="og:title"]')).toBe(title);
    expect(await content('meta[name="twitter:title"]')).toBe(title);
    expect(await content('meta[property="og:url"]')).toBe(url);
    expect(await content('meta[property="og:image"]')).toContain("/opengraph-image");
    expect(await content('meta[property="og:description"]')).toBe(await content('meta[name="description"]'));

    const data = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(data.flatMap((text) => JSON.parse(text)["@graph"].map((item: { "@type": string }) => item["@type"]))).toEqual(types);
  });
}

test("o artigo tem os dados de autor, data e tema", async ({ page }) => {
  await page.goto("/blog/artigo-ficticio");

  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data).toMatchObject({
    "@type": "BlogPosting",
    url: `${site}/blog/artigo-ficticio`,
    articleSection: "IA",
    author: { name: "Gleydson Santos" },
  });
});
