import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import "../setup";
import {
  act,
  cleanup,
  fireEvent,
  render,
  waitFor,
} from "@testing-library/react";
import { AuraThemeSelector } from "@/features/planning-poker/components/AuraThemeSelector";
import { PokerInput } from "@/features/planning-poker/components/PokerInput";
import { AuraLayer } from "@/features/planning-poker/lib/aura-clash/aura-gl.js";

describe("aura themes", () => {
  beforeEach(() => {
    localStorage.clear();
    window.matchMedia = () => ({ matches: true }) as MediaQueryList;
  });
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("switches the input theme, keeps it on remount and supports all three choices", () => {
    const view = render(
      <>
        <AuraThemeSelector />
        <PokerInput aria-label="Story" />
      </>,
    );
    const input = view.getByLabelText("Story");
    expect(input.parentElement?.getAttribute("data-aura-theme")).toBe("arcane");
    fireEvent.click(view.getByRole("button", { name: "Thunder" }));
    expect(input.parentElement?.getAttribute("data-aura-theme")).toBe(
      "thunder",
    );
    expect(localStorage.getItem("planning-poker:aura-theme")).toBe("thunder");
    fireEvent.click(view.getByRole("button", { name: "Solar" }));
    expect(input.parentElement?.getAttribute("data-aura-theme")).toBe("solar");
    view.unmount();
    const next = render(
      <>
        <AuraThemeSelector />
        <PokerInput aria-label="Story" />
      </>,
    );
    expect(
      next.getByRole("button", { name: "Solar" }).getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      next
        .getByLabelText("Story")
        .parentElement?.getAttribute("data-aura-theme"),
    ).toBe("solar");
  });

  it("changes the active aura shader palette while the input stays focused", async () => {
    window.matchMedia = () => ({ matches: false }) as MediaQueryList;
    const palette = spyOn(AuraLayer.prototype, "setPalette");
    const draw = spyOn(AuraLayer.prototype, "render").mockImplementation(
      () => {},
    );
    try {
      const view = render(
        <>
          <AuraThemeSelector />
          <PokerInput aria-label="Story" />
        </>,
      );
      const input = view.getByLabelText("Story") as HTMLInputElement;
      act(() => input.focus());
      await waitFor(() => expect(palette).toHaveBeenCalledWith("arcane"));
      fireEvent.input(input, { target: { value: "A" } });
      expect(view.getByText("01")).toBeDefined();
      const originalCanvas = input.parentElement?.querySelector("canvas");
      const thunder = view.getByRole("button", { name: "Thunder" });
      expect(fireEvent.pointerDown(thunder, { pointerType: "mouse" })).toBe(
        false,
      );
      fireEvent.click(thunder);
      await waitFor(() => expect(palette).toHaveBeenCalledWith("volt"));
      fireEvent.click(view.getByRole("button", { name: "Solar" }));
      await waitFor(() => expect(palette).toHaveBeenCalledWith("solar"));
      expect(document.activeElement).toBe(input);
      expect(input.value).toBe("A");
      expect(view.getByText("01")).toBeDefined();
      expect(input.parentElement?.querySelector("canvas")).toBe(originalCanvas);
      view.unmount();
    } finally {
      draw.mockRestore();
      palette.mockRestore();
    }
  });
});
