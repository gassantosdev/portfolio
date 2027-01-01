import { expect, test, type Page } from "@playwright/test";
import { brandMark } from "../lib/brand";
import { offlineBrowserArg } from "../playwright.config";

// O WebGL do Chromium de teste é por software, que precisa ser liberado. Só aqui: ele pesa no processador.
test.use({
  launchOptions: { args: [offlineBrowserArg, "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
});

// A peça em movimento, desenhada por software, disputa o processador: um teste por vez, com folga.
test.describe.configure({ mode: "default", timeout: 60_000 });

const hero = (page: Page) => page.locator("#inicio");
const mark = (page: Page) => hero(page).getByRole("img");
const piece = (page: Page) => hero(page).locator("canvas[data-mark-3d]");
const heroHeight = async (page: Page) => (await hero(page).boundingBox())?.height;
const shown = async (page: Page) => {
  await mark(page).scrollIntoViewIfNeeded();
  await expect(piece(page)).toHaveCSS("opacity", "1", { timeout: 15_000 });
  await expect(mark(page)).toHaveCSS("opacity", "0");
};

/**
 * Claridade média (0 a 255) de um quadrado dentro do traço "produto", onde a peça é opaca e
 * o fundo da página não aparece. É lida da tela: o canvas WebGL não guarda o quadro.
 */
async function productLightness(page: Page) {
  const shot = (await piece(page).screenshot()).toString("base64");
  return page.evaluate(
    async ({ shot, viewBox }) => {
      const bytes = Uint8Array.from(atob(shot), (char) => char.charCodeAt(0));
      const image = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
      const context = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
      context.drawImage(image, 0, 0);
      // O meio da parte mais à esquerda do anel, em coordenadas do viewBox.
      const [minX, minY, width, height] = viewBox.split(" ").map(Number);
      // O canvas sobra 6% de cada lado do viewBox.
      const x = Math.round((((10 - minX) / width + 0.06) / 1.12) * image.width);
      const y = Math.round((((100 - minY) / height + 0.06) / 1.12) * image.height);
      const { data } = context.getImageData(x - 2, y - 2, 5, 5);
      return data.reduce((sum, value, index) => (index % 4 === 3 ? sum : sum + value), 0) / 75;
    },
    { shot, viewBox: brandMark.viewBox },
  );
}

/** Guarda o texto de cada JavaScript baixado que contém o renderizador do 3D. */
function watchThreeChunks(page: Page) {
  const chunks: string[] = [];
  page.on("response", async (response) => {
    if (!response.url().endsWith(".js")) return;
    const body = await response.text().catch(() => "");
    if (body.includes("THREE.WebGLRenderer")) chunks.push(response.url());
  });
  return chunks;
}

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    // A falha de rede provocada pelo teste é registrada pelo próprio navegador.
    if (message.type() === "error" && !message.text().startsWith("Failed to load resource")) {
      errors.push(message.text());
    }
  });
  return errors;
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
});

test("o SVG vem no HTML e o 3D entra depois, sem mudar a altura da hero", async ({ page, request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain('role="img"');

  await page.addInitScript(() => {
    window.requestIdleCallback = (callback) => window.setTimeout(callback, 1_500);
  });
  await page.goto("/");
  await expect(mark(page)).toHaveCSS("opacity", "1");
  await page.evaluate(() => document.fonts.ready);
  const before = await heroHeight(page);

  await shown(page);

  expect(await heroHeight(page)).toBe(before);
  await expect(piece(page)).toHaveAttribute("aria-hidden", "true");
  const drawn = await piece(page).screenshot();
  await piece(page).evaluate((canvas) => (canvas.style.visibility = "hidden"));
  expect(drawn.equals(await hero(page).locator("[data-mark-box]").screenshot())).toBe(false);
});

test("a página inicial baixa o pacote do 3D e /servicos não", async ({ page }) => {
  const chunks = watchThreeChunks(page);
  await page.goto("/servicos");
  await page.waitForLoadState("networkidle");
  expect(chunks).toEqual([]);

  await page.goto("/");
  await shown(page);
  await expect.poll(() => chunks.length).toBeGreaterThan(0);
});

test("trocar o tema muda as cores da peça, sem recarregar", async ({ page }) => {
  await page.goto("/");
  await shown(page);
  await page.evaluate(() => Object.assign(window, { samePage: true }));
  // Escura no tema claro e clara no escuro, como o token da metade "produto".
  expect(await productLightness(page)).toBeLessThan(90);

  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));

  await expect.poll(() => productLightness(page), { timeout: 15_000 }).toBeGreaterThan(140);
  expect(await page.evaluate(() => "samePage" in window)).toBe(true);
});

for (const { name, prepare } of [
  {
    name: "sem WebGL",
    prepare: (page: Page) =>
      page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
          return type.startsWith("webgl") ? null : Reflect.apply(original, this, [type, ...rest]);
        } as typeof original;
      }),
  },
  {
    name: "com economia de dados",
    prepare: (page: Page) =>
      page.addInitScript(() => {
        Object.defineProperty(navigator, "connection", { value: { saveData: true } });
      }),
  },
  {
    name: "com movimento reduzido",
    prepare: (page: Page) => page.emulateMedia({ reducedMotion: "reduce" }),
  },
]) {
  test(`${name}, fica o SVG e o pacote não é baixado`, async ({ page }) => {
    const errors = watchErrors(page);
    const chunks = watchThreeChunks(page);
    await prepare(page);
    await page.goto("/");
    await mark(page).scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);

    await expect(mark(page)).toHaveCSS("opacity", "1");
    expect(chunks).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("com falha ao baixar, fica o SVG sem erro", async ({ page }) => {
  const errors = watchErrors(page);
  let blocked = 0;
  await page.route("**/*.js", async (route) => {
    const response = await route.fetch();
    if (!(await response.text()).includes("THREE.WebGLRenderer")) return route.fulfill({ response });
    blocked++;
    return route.abort();
  });
  await page.goto("/");
  await mark(page).scrollIntoViewIfNeeded();

  await expect.poll(() => blocked).toBeGreaterThan(0);
  await expect(mark(page)).toHaveCSS("opacity", "1");
  await expect(piece(page)).toHaveCSS("opacity", "0");
  expect(errors).toEqual([]);
  // Um script ainda em trânsito pela rota não pode derrubar o teste ao fechar a página.
  await page.unrouteAll({ behavior: "ignoreErrors" });
});

test("com o contexto gráfico perdido, o SVG volta", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await shown(page);

  await piece(page).evaluate((canvas: HTMLCanvasElement) =>
    canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext(),
  );

  await expect(mark(page)).toHaveCSS("opacity", "1");
  await expect(piece(page)).toHaveCSS("opacity", "0");
  expect(errors).toEqual([]);
});
