import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import "../setup";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { PokerCheckbox } from "@/features/planning-poker/components/PokerCheckbox";

describe("PokerCheckbox", () => {
  const originalGetComputedStyle = globalThis.getComputedStyle;
  beforeEach(() => {
    localStorage.setItem("planning-poker:sound-enabled", "false");
    window.matchMedia = () => ({ matches: true }) as MediaQueryList;
    globalThis.getComputedStyle = window.getComputedStyle.bind(window);
  });
  afterEach(() => {
    cleanup();
    localStorage.clear();
    globalThis.getComputedStyle = originalGetComputedStyle;
  });

  it("keeps the accessible checkbox and emits changes when checked and unchecked", () => {
    const changes: (boolean | "indeterminate")[] = [];
    const view = render(
      <>
        <PokerCheckbox
          id="spectator"
          onCheckedChange={(checked) => changes.push(checked)}
        />
        <label htmlFor="spectator">Spectator</label>
      </>,
    );
    const checkbox = view.getByRole("checkbox", { name: "Spectator" });
    fireEvent.click(checkbox);
    expect(changes).toEqual([true]);
    expect(checkbox.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(checkbox);
    expect(changes).toEqual([true, false]);
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
  });

  it("shows the golden carved check for the facilitator checkbox only", () => {
    const view = render(
      <>
        <PokerCheckbox id="facilitator" guardCrush />
        <label htmlFor="facilitator">Facilitator</label>
        <PokerCheckbox id="other" />
        <label htmlFor="other">Other</label>
      </>,
    );
    const checkbox = view.getByRole("checkbox", { name: "Facilitator" });
    const other = view.getByRole("checkbox", { name: "Other" });
    expect(
      checkbox.parentElement?.querySelector(".poker-crystal-guard"),
    ).not.toBeNull();
    expect(
      checkbox.parentElement
        ?.querySelector(".poker-guard-crush-sfx")
        ?.getAttribute("aria-hidden"),
    ).toBe("true");
    fireEvent.click(checkbox);
    expect(checkbox.getAttribute("data-state")).toBe("checked");
    expect(
      checkbox.parentElement?.querySelectorAll(".poker-golden-check path"),
    ).toHaveLength(3);
    expect(
      other.parentElement?.querySelector(".poker-golden-check"),
    ).toBeNull();
    fireEvent.click(checkbox);
    expect(checkbox.getAttribute("data-state")).toBe("unchecked");
  });
});
