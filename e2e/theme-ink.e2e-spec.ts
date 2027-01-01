import { expect, test, type Page } from "@playwright/test";

type InkWindow = Window & { inkTransitions: ViewTransition[] };

const button = (page: Page) => page.getByRole("button", { name: /Mudar para o tema/ });
const html = (page: Page) => page.locator("html");

/** Guarda as transições iniciadas; `mode` simula a falha ou a interrupção delas. */
async function spyOnTransitions(page: Page, mode: "run" | "skip" | "throw" = "run") {
  await page.addInitScript((behavior) => {
    const inkWindow = window as unknown as InkWindow;
    inkWindow.inkTransitions = [];
    const original = Document.prototype.startViewTransition;

    Document.prototype.startViewTransition = function (this: Document, update) {
      if (behavior === "throw") throw new DOMException("falha fictícia", "InvalidStateError");
      const transition = original.call(this, update);
      inkWindow.inkTransitions.push(transition);
      if (behavior === "skip") transition.skipTransition();
      return transition;
    };
  }, mode);
}

const transitionCount = (page: Page) =>
  page.evaluate(() => (window as unknown as InkWindow).inkTransitions.length);

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

async function openLight(page: Page, path = "/privacidade") {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

async function clickToDark(page: Page) {
  // Antes de a página ficar interativa o clique se perde; por isso a nova tentativa.
  await expect(async () => {
    if ((await html(page).getAttribute("data-theme")) !== "dark") await button(page).click();
    await expect(html(page)).toHaveAttribute("data-theme", "dark", { timeout: 1_000 });
  }).toPass();
}

/** Para a animação no começo, para dar tempo de olhar a camada nova. */
const pauseInk = (page: Page) =>
  page.evaluate(async () => {
    await (window as unknown as InkWindow).inkTransitions[0].ready;
    const animations = document.getAnimations().filter((animation) => {
      const effect = animation.effect as KeyframeEffect;
      return effect.pseudoElement?.startsWith("::view-transition");
    });
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = 0;
    }
    return animations.map((animation) => ({
      pseudo: (animation.effect as KeyframeEffect).pseudoElement,
      duration: Number(animation.effect?.getTiming().duration),
    }));
  });

const finishInk = (page: Page) =>
  page.evaluate(async () => {
    for (const animation of document.getAnimations()) {
      if ((animation.effect as KeyframeEffect).pseudoElement) animation.finish();
    }
    await (window as unknown as InkWindow).inkTransitions[0].finished;
  });

/** Diz se cada canto da tela está escuro, lendo um ponto da imagem dela. */
async function darkCorners(page: Page) {
  const image = (await page.screenshot({ scale: "css" })).toString("base64");

  return page.evaluate(async (data) => {
    const picture = new Image();
    picture.src = `data:image/png;base64,${data}`;
    await picture.decode();
    const canvas = document.createElement("canvas");
    canvas.width = picture.width;
    canvas.height = picture.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(picture, 0, 0);
    const right = picture.width - 3;
    const bottom = picture.height - 3;

    return [
      [2, 2],
      [right, 2],
      [2, bottom],
      [right, bottom],
    ].map(([x, y]) => {
      const [red, green, blue] = context.getImageData(x, y, 1, 1).data;
      return (red + green + blue) / 3 < 128;
    });
  }, image);
}

test("o clique troca o tema dentro da transição, com a origem no botão", async ({ page }) => {
  await spyOnTransitions(page);
  await openLight(page);
  const box = (await button(page).boundingBox())!;

  await clickToDark(page);

  expect(await transitionCount(page)).toBe(1);
  const origin = await html(page).evaluate((root) => ({
    x: parseFloat(root.style.getPropertyValue("--ink-x")),
    y: parseFloat(root.style.getPropertyValue("--ink-y")),
  }));
  // O efeito de mouse sobe o botão em até 2 px.
  expect(Math.abs(origin.x - (box.x + box.width / 2))).toBeLessThanOrEqual(3);
  expect(Math.abs(origin.y - (box.y + box.height / 2))).toBeLessThanOrEqual(3);
  expect(await page.evaluate(() => window.localStorage.getItem("theme"))).toBe("dark");
});

test("a mancha revela o tema novo e não deixa máscara", async ({ page }) => {
  await spyOnTransitions(page);
  await openLight(page);
  expect(await darkCorners(page)).toEqual([false, false, false, false]);

  await clickToDark(page);
  const animations = await pauseInk(page);

  // Só a camada nova anima: o fade do navegador fica desligado.
  expect(animations.map((animation) => animation.pseudo)).toEqual(["::view-transition-new(root)"]);
  expect(animations[0].duration).toBeLessThanOrEqual(700);
  const mask = await page.evaluate(
    () => getComputedStyle(document.documentElement, "::view-transition-new(root)").maskImage,
  );
  expect(mask).toContain("data:image/svg+xml");
  // No começo da animação, a tela ainda mostra o tema antigo.
  expect(await darkCorners(page)).toEqual([false, false, false, false]);

  await finishInk(page);

  expect(await page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement).length)).toBe(0);
  await expect(html(page)).toHaveCSS("mask-image", "none");
  expect(await darkCorners(page)).toEqual([true, true, true, true]);
});

test("com movimento reduzido, troca sem transição", async ({ page }) => {
  await spyOnTransitions(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openLight(page);

  await clickToDark(page);

  expect(await transitionCount(page)).toBe(0);
});

test("sem a API do navegador, troca na hora e sem erro", async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => {
    delete (Document.prototype as { startViewTransition?: unknown }).startViewTransition;
  });
  await openLight(page);

  await clickToDark(page);

  expect(errors).toEqual([]);
});

test("a mudança do sistema troca sem transição", async ({ page }) => {
  await spyOnTransitions(page);
  await openLight(page);

  await page.emulateMedia({ colorScheme: "dark" });

  await expect(html(page)).toHaveAttribute("data-theme", "dark");
  expect(await transitionCount(page)).toBe(0);
});

for (const [mode, name] of [
  ["throw", "falha"],
  ["skip", "interrupção"],
] as const) {
  test(`com ${name} da transição, o tema muda sem erro no console`, async ({ page }) => {
    const errors = collectErrors(page);
    await spyOnTransitions(page, mode);
    await openLight(page);

    await clickToDark(page);

    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(10, 16, 48)");
    expect(errors).toEqual([]);
  });
}
