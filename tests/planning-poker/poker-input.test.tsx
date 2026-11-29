import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import "../setup";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { PokerInput } from "@/features/planning-poker/components/PokerInput";

describe("PokerInput", () => {
  beforeEach(() => {
    localStorage.setItem("planning-poker:sound-enabled", "false");
    window.matchMedia = () => ({ matches: true }) as MediaQueryList;
  });
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("keeps input, focus, blur and Enter handlers working with reduced motion", () => {
    let inputs = 0;
    let focuses = 0;
    let blurs = 0;
    let keys = 0;
    const view = render(
      <PokerInput
        aria-label="Story"
        onInput={() => inputs++}
        onFocus={() => focuses++}
        onBlur={() => blurs++}
        onKeyDown={() => keys++}
      />,
    );
    const input = view.getByLabelText("Story") as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.input(input, { target: { value: "งาน" } });
    expect(inputs).toBe(1);
    expect(focuses).toBe(1);
    expect(view.getByText("COMBO")).toBeDefined();
    expect(view.getByText("01")).toBeDefined();
    expect(fireEvent.keyDown(input, { key: "Enter", isComposing: true })).toBe(
      true,
    );
    expect(keys).toBe(1);
    fireEvent.blur(input);
    expect(blurs).toBe(1);
    expect(view.queryByText("COMBO")).not.toBeNull();
    fireEvent.focus(input);
    expect(view.getByText("01")).toBeDefined();
  });
});
