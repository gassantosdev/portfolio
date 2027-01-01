// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { animateMark } from "@/lib/brand3d/animate";
import type { IRotation } from "@/lib/brand3d/motion";

const DEGREE = Math.PI / 180;
const frames = new Map<number, FrameRequestCallback>();
const drawn: IRotation[] = [];
const draw = vi.fn((rotation: IRotation) => drawn.push(rotation));
const onChange = vi.fn();
const disconnect = vi.fn();
let lastFrameId = 0;
let clock = 0;
let isReducedMotion = false;
let visibility: DocumentVisibilityState = "visible";
let intersect: (isIntersecting: boolean) => void;
let motionListeners: Set<() => void>;
let hero: HTMLElement;
let canvas: HTMLCanvasElement;
let mark: ReturnType<typeof animateMark>;

/** Roda quadros de uma tela de 60 Hz. */
function run(milliseconds: number) {
  for (const end = clock + milliseconds; clock < end; ) {
    clock += 1_000 / 60;
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((callback) => callback(clock));
  }
}

function move(clientX: number, pointerType = "mouse") {
  const event = new MouseEvent("pointermove", { clientX, clientY: 300 });
  hero.dispatchEvent(Object.defineProperty(event, "pointerType", { value: pointerType }));
}

const leave = () => hero.dispatchEvent(new MouseEvent("pointerleave"));
const angle = () => drawn[drawn.length - 1].y / DEGREE;

function setReducedMotion(value: boolean) {
  isReducedMotion = value;
  motionListeners.forEach((listener) => listener());
}

function setVisibility(state: DocumentVisibilityState) {
  visibility = state;
  document.dispatchEvent(new Event("visibilitychange"));
}

beforeEach(() => {
  frames.clear();
  drawn.length = 0;
  clock = 0;
  isReducedMotion = false;
  visibility = "visible";
  motionListeners = new Set();
  vi.clearAllMocks();

  document.body.innerHTML = "<section><canvas></canvas></section>";
  hero = document.querySelector("section")!;
  canvas = document.querySelector("canvas")!;
  // A hero tem 1000 x 600 e a marca fica no meio.
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 1_000, 600));
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() => visibility);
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

  mark = animateMark(canvas, { draw, onChange });
});

afterEach(() => {
  mark.stop();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("movimento da peça", () => {
  it("balança sozinha, dentro de 12 graus", () => {
    intersect(true);
    expect(onChange).toHaveBeenCalledWith(true);

    run(8_000);

    const angles = drawn.map((rotation) => rotation.y / DEGREE);
    expect(Math.max(...angles)).toBeGreaterThan(11);
    expect(Math.min(...angles)).toBeLessThan(-11);
    expect(Math.max(...angles.map(Math.abs))).toBeLessThanOrEqual(12);
  });

  it("desenha no máximo 30 vezes por segundo", () => {
    intersect(true);
    const before = drawn.length;

    run(1_000);

    expect(drawn.length - before).toBeGreaterThanOrEqual(28);
    expect(drawn.length - before).toBeLessThanOrEqual(31);
  });

  it("inclina com atraso para o lado do mouse e volta ao balanço quando ele sai", () => {
    intersect(true);
    run(100);

    move(0);
    run(40);
    expect(angle()).toBeGreaterThan(-12);
    run(2_000);
    expect(angle()).toBeCloseTo(-20, 0);

    move(1_000);
    run(2_000);
    expect(angle()).toBeCloseTo(20, 0);

    leave();
    run(2_000);
    expect(Math.abs(angle())).toBeLessThanOrEqual(12);
  });

  it("não se inclina com o toque", () => {
    intersect(true);
    move(0, "touch");
    run(2_000);

    // Aos 2 s o balanço está no máximo para a direita; o toque puxaria para a esquerda.
    expect(angle()).toBeGreaterThan(9);
  });
});

describe("quando a peça não é vista", () => {
  const expectStill = () => {
    const before = drawn.length;
    mark.redraw();
    run(500);
    expect(frames.size).toBe(0);
    expect(drawn).toHaveLength(before);
  };

  it("não desenha antes de aparecer na tela", () => {
    expectStill();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("para fora da tela e volta ao reaparecer", () => {
    intersect(true);
    intersect(false);
    expectStill();

    intersect(true);
    expect(frames.size).toBe(1);
  });

  it("para com a aba oculta e volta com ela", () => {
    intersect(true);
    setVisibility("hidden");
    expectStill();

    setVisibility("visible");
    expect(frames.size).toBe(1);
  });

  it("para ao sair da página e não deixa nada ligado", () => {
    intersect(true);
    const removed = vi.spyOn(hero, "removeEventListener");

    mark.stop();
    const before = drawn.length;
    setVisibility("visible");
    run(500);

    expect(frames.size).toBe(0);
    expect(drawn).toHaveLength(before);
    expect(motionListeners.size).toBe(0);
    expect(disconnect).toHaveBeenCalled();
    expect(removed.mock.calls.map(([type]) => type)).toEqual(["pointermove", "pointerleave"]);
  });

  it("com o movimento reduzido ligado, para e volta ao SVG; desligado, retoma", () => {
    intersect(true);

    setReducedMotion(true);
    expect(onChange).toHaveBeenLastCalledWith(false);
    expectStill();

    setReducedMotion(false);
    expect(onChange).toHaveBeenLastCalledWith(true);
    expect(frames.size).toBe(1);
  });

  it("com o contexto gráfico perdido, para e volta ao SVG de vez", () => {
    intersect(true);

    canvas.dispatchEvent(new Event("webglcontextlost"));
    intersect(true);
    setVisibility("visible");

    expect(onChange).toHaveBeenLastCalledWith(false);
    expectStill();
  });
});
