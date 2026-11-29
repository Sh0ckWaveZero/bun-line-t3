import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import "../setup";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { PokerCheckboxChain } from "@/features/planning-poker/components/PokerCheckboxChain";
import { AuraThemeSelector } from "@/features/planning-poker/components/AuraThemeSelector";
import { AuraLayer } from "@/features/planning-poker/lib/aura-clash/aura-gl.js";
import { VfxCanvas } from "@/features/planning-poker/lib/aura-clash/vfx-engine.js";

describe("PokerCheckboxChain", () => {
  beforeEach(() => {
    window.matchMedia = () => ({ matches: true }) as MediaQueryList;
  });
  afterEach(cleanup);

  it("shows all clear only while both options are selected with reduced motion", () => {
    const view = render(
      <PokerCheckboxChain isComplete={false}>
        <span>Options</span>
      </PokerCheckboxChain>,
    );
    expect(view.queryByText("ALL CLEAR · 2× CHAIN")).toBeNull();
    view.rerender(
      <PokerCheckboxChain isComplete>
        <span>Options</span>
      </PokerCheckboxChain>,
    );
    expect(view.getByText("ALL CLEAR · 2× CHAIN")).toBeDefined();
    expect(
      view
        .getByRole("group", { name: "Room options" })
        .getAttribute("data-chain-active"),
    ).toBe("true");
    view.rerender(
      <PokerCheckboxChain isComplete={false}>
        <span>Options</span>
      </PokerCheckboxChain>,
    );
    expect(view.queryByText("ALL CLEAR · 2× CHAIN")).toBeNull();
  });

  it("starts the chain effect and releases both canvases when an option is cleared", async () => {
    window.matchMedia = () => ({ matches: false }) as MediaQueryList;
    const context = spyOn(
      window.HTMLCanvasElement.prototype,
      "getContext",
    ).mockReturnValue({} as CanvasRenderingContext2D);
    const draw = spyOn(AuraLayer.prototype, "render").mockImplementation(
      () => {},
    );
    const bolt = spyOn(VfxCanvas.prototype, "bolt").mockImplementation(
      () => {},
    );
    const sparks = spyOn(VfxCanvas.prototype, "sparks").mockImplementation(
      () => {},
    );
    try {
      const view = render(
        <>
          <AuraThemeSelector />
          <PokerCheckboxChain isComplete>
            <button role="checkbox" aria-checked="true" />
            <button role="checkbox" aria-checked="true" />
          </PokerCheckboxChain>
        </>,
      );
      await waitFor(() => expect(bolt).toHaveBeenCalledTimes(2));
      expect(view.container.querySelectorAll("canvas")).toHaveLength(2);
      const originalCanvases = Array.from(
        view.container.querySelectorAll("canvas"),
      );
      fireEvent.click(view.getByRole("button", { name: "Solar" }));
      expect(Array.from(view.container.querySelectorAll("canvas"))).toEqual(
        originalCanvases,
      );
      expect(bolt).toHaveBeenCalledTimes(2);
      expect(view.getByText("ALL CLEAR · 2× CHAIN")).toBeDefined();
      expect(
        view
          .getAllByRole("checkbox")
          .every((box) => box.getAttribute("aria-checked") === "true"),
      ).toBe(true);
      view.rerender(
        <PokerCheckboxChain isComplete={false}>
          <button role="checkbox" aria-checked="false" />
          <button role="checkbox" aria-checked="false" />
        </PokerCheckboxChain>,
      );
      expect(view.container.querySelectorAll("canvas")).toHaveLength(0);
      view.unmount();
    } finally {
      context.mockRestore();
      draw.mockRestore();
      bolt.mockRestore();
      sparks.mockRestore();
    }
  });
});
