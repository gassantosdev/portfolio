import { expect, test, type Page } from "@playwright/test";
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

async function open(page: Page) {
  await page.goto("/");
  await mark(page).scrollIntoViewIfNeeded();
  await expect(piece(page)).toHaveCSS("opacity", "1", { timeout: 15_000 });
  await expect(mark(page)).toHaveCSS("opacity", "0");
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
});

test("a peça balança sozinha", async ({ page }) => {
  await open(page);

  const first = await piece(page).screenshot();

  await expect.poll(async () => first.equals(await piece(page).screenshot())).toBe(false);
});

test("ligar o movimento reduzido com a página aberta volta ao SVG", async ({ page }) => {
  await open(page);

  await page.emulateMedia({ reducedMotion: "reduce" });

  await expect(mark(page)).toHaveCSS("opacity", "1", { timeout: 15_000 });
  await expect(piece(page)).toHaveCSS("opacity", "0", { timeout: 15_000 });
});

test("ao sair da página, a memória gráfica é liberada", async ({ page }) => {
  await open(page);
  const context = await piece(page).evaluateHandle((canvas: HTMLCanvasElement) => canvas.getContext("webgl2")!);

  await page.getByRole("link", { name: "Conhecer os serviços" }).click();

  await expect(page).toHaveURL("/servicos");
  await expect.poll(() => context.evaluate((gl) => gl.isContextLost())).toBe(true);
});

test("os links da hero continuam clicáveis com a peça desenhada", async ({ page }) => {
  await open(page);

  await page.getByRole("link", { name: "Falar sobre um projeto" }).click();

  await expect(page).toHaveURL("/#contato");
});

test("o toque na peça não impede a rolagem", async ({ page, isMobile }) => {
  test.skip(!isMobile, "só há toque no celular");
  await open(page);
  const box = (await piece(page).boundingBox())!;
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const scrollY = () => page.evaluate(() => window.scrollY);
  const before = await scrollY();

  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] });
  for (let step = 1; step <= 10; step++) {
    const touchPoints = [{ x: start.x, y: start.y - step * 20 }];
    await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints });
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });

  await expect.poll(scrollY).toBeGreaterThan(before);
});
