import { afterEach, describe, expect, test } from "bun:test";
import { VfxCanvas } from "../../src/features/planning-poker/lib/aura-clash/vfx-engine.js";

describe("Aura Clash vote effect lifecycle", () => {
  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;
  const originalRaf = globalThis.requestAnimationFrame;
  const originalCancel = globalThis.cancelAnimationFrame;

  afterEach(() => {
    globalThis.document = originalDocument;
    globalThis.window = originalWindow;
    globalThis.requestAnimationFrame = originalRaf;
    globalThis.cancelAnimationFrame = originalCancel;
  });

  test("runs frames only while an effect is active and cancels on disposal", () => {
    let callback: FrameRequestCallback | undefined;
    let removed = false;
    let cancelled = false;
    const context = {
      setTransform() {},
      clearRect() {},
      save() {},
      restore() {},
    };
    const canvas = {
      style: {},
      width: 0,
      height: 0,
      getContext: () => context,
      remove: () => {
        removed = true;
      },
    };
    globalThis.document = {
      createElement: () => canvas,
    } as unknown as Document;
    globalThis.window = { devicePixelRatio: 1 } as unknown as Window &
      typeof globalThis;
    globalThis.requestAnimationFrame = (next) => {
      callback = next;
      return 1;
    };
    globalThis.cancelAnimationFrame = () => {
      cancelled = true;
      callback = undefined;
    };

    const host = { clientWidth: 100, clientHeight: 80, appendChild() {} };
    const fx = new VfxCanvas(host, { bleed: 0 });
    expect(callback).toBeUndefined();
    fx.add({ dur: 10, draw() {} });
    expect(callback).toBeDefined();
    const first = callback!;
    callback = undefined;
    first(performance.now() + 20);
    expect(callback).toBeDefined();
    const clear = callback!;
    callback = undefined;
    clear(performance.now() + 40);
    expect(callback).toBeUndefined();

    fx.add({ dur: 10, draw() {} });
    fx.dispose();
    expect(cancelled).toBe(true);
    expect(removed).toBe(true);
    expect(callback).toBeUndefined();
  });
});
