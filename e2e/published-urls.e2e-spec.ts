import { expect, test } from "@playwright/test";

for (const path of ["/", "/blog", "/sitemap.xml", "/robots.txt"]) {
  test(`${path} responde 200`, async ({ request }) => {
    const response = await request.get(path);

    expect(response.status()).toBe(200);
  });
}

for (const path of ["/endereco-que-nao-existe", "/blog/artigo-que-nao-existe"]) {
  test(`${path} responde 404`, async ({ request }) => {
    const response = await request.get(path);

    expect(response.status()).toBe(404);
  });
}
