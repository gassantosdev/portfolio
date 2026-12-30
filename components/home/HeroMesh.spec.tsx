import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroMesh } from "@/components/home/HeroMesh";

const size = { width: 640, height: 600 };
const frames = new Map<number, FrameRequestCallback>();
const strokes: string[] = [];
let lastFrameId = 0;
let isReducedMotion = false;
let visibility: DocumentVisibilityState = "visible";
let intersect: (isIntersecting: boolean) => void;
let resize: () => void;
let motionListeners: Set<() => void>;
const disconnect = vi.fn();

const context = {
  strokeStyle: "",
  fillStyle: "" as unknown,
  lineWidth: 0,
  globalCompositeOperation: "source-over",
  setTransform: vi.fn(),
  clearRect: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  fillRect: vi.fn(),
  createLinearGradient: () => ({ addColorStop: vi.fn() }),
  stroke: () => strokes.push(context.strokeStyle),
};

function runFrame(time: number) {
  const pending = [...frames.values()];
  frames.clear();
  pending.forEach((callback) => callback(time));
}

function setVisibility(state: DocumentVisibilityState) {
  visibility = state;
  document.dispatchEvent(new Event("visibilitychange"));
}

function renderMesh() {
  const view = render(<HeroMesh />);
  const canvas = view.container.querySelector("canvas") as HTMLCanvasElement;
  return { ...view, canvas };
}

beforeEach(() => {
  frames.clear();
  strokes.length = 0;
  isReducedMotion = false;
  visibility = "visible";
  size.width = 640;
  motionListeners = new Set();
  disconnect.mockClear();
  document.documentElement.setAttribute("data-theme", "light");

  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as never);
  vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(() => size.width);
  vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(() => size.height);
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() => visibility);
  vi.spyOn(window, "getComputedStyle").mockImplementation(() => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return { getPropertyValue: () => (isDark ? "#9db2ff" : "#2350f5") } as never;
  });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++lastFrameId, callback);
    return lastFrameId;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  vi.stubGlobal("matchMedia", () => ({
    get matches() {
      return isReducedMotion;
    },
    addEventListener: (_type: string, listener: () => void) => motionListeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => motionListeners.delete(listener),
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        intersect = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("malha da hero", () => {
  it("é decorativa e não recebe toque", () => {
    const { canvas } = renderMesh();

    expect(canvas.getAttribute("aria-hidden")).toBe("true");
    expect(canvas.className).toContain("pointer-events-none");
  });

  it("anima quando está visível", () => {
    renderMesh();
    intersect(true);
    const before = strokes.length;

    runFrame(16);
    runFrame(32);

    expect(strokes.length).toBe(before + 2);
    expect(frames.size).toBe(1);
  });

  it("com movimento reduzido, desenha parada e não agenda quadros", () => {
    isReducedMotion = true;
    renderMesh();
    intersect(true);

    expect(strokes.length).toBeGreaterThan(0);
    expect(frames.size).toBe(0);
  });

  it("para quando o movimento reduzido é ligado", () => {
    renderMesh();
    intersect(true);

    isReducedMotion = true;
    motionListeners.forEach((listener) => listener());

    expect(frames.size).toBe(0);
  });

  it("pausa fora da tela e volta ao reaparecer", () => {
    renderMesh();
    intersect(false);
    expect(frames.size).toBe(0);

    intersect(true);
    expect(frames.size).toBe(1);
    intersect(false);
    expect(frames.size).toBe(0);
  });

  it("pausa com a aba oculta e volta com ela", () => {
    renderMesh();
    intersect(true);

    setVisibility("hidden");
    expect(frames.size).toBe(0);
    setVisibility("visible");
    expect(frames.size).toBe(1);
  });

  it("ajusta o desenho ao tamanho da janela", () => {
    const { canvas } = renderMesh();
    expect(canvas.width).toBe(640);

    size.width = 180;
    resize();

    expect(canvas.width).toBe(180);
  });

  it("para tudo ao sair da página", () => {
    const { unmount } = renderMesh();
    intersect(true);

    unmount();
    const before = strokes.length;
    setVisibility("visible");

    expect(frames.size).toBe(0);
    expect(motionListeners.size).toBe(0);
    expect(disconnect).toHaveBeenCalledTimes(2);
    expect(strokes.length).toBe(before);
  });

  it("sem suporte a canvas, não faz nada e não quebra", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    expect(() => renderMesh()).not.toThrow();
    expect(frames.size).toBe(0);
  });

  it("trocar o tema redesenha com a cor do token novo", async () => {
    isReducedMotion = true;
    renderMesh();
    expect(strokes.at(-1)).toBe("#2350f5");

    document.documentElement.setAttribute("data-theme", "dark");

    await vi.waitFor(() => expect(strokes.at(-1)).toBe("#9db2ff"));
  });
});
