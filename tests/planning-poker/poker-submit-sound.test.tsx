import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import "../setup";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { PokerSubmitButton } from "@/features/planning-poker/components/PokerSubmitButton";
import { SoundToggle } from "@/features/planning-poker/components/SoundToggle";
import { PokerInput } from "@/features/planning-poker/components/PokerInput";

describe("planning poker submit sound", () => {
  const originalAudio = globalThis.Audio;
  let instances: FakeAudio[];
  class FakeAudio {
    volume = 1;
    playbackRate = 1;
    preservesPitch = true;
    played = 0;
    paused = 0;
    onended: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(public src: string) {
      instances.push(this);
    }
    play() {
      this.played++;
      return Promise.resolve();
    }
    pause() {
      this.paused++;
    }
  }
  beforeEach(() => {
    localStorage.clear();
    instances = [];
    globalThis.Audio = FakeAudio as unknown as typeof Audio;
  });
  afterEach(() => {
    cleanup();
    instances.forEach((audio) => audio.onended?.());
    globalThis.Audio = originalAudio;
    localStorage.clear();
  });

  it("plays on create or join, continues after unmount, and stops when muted", () => {
    let submitted = 0;
    const page = render(
      <PokerSubmitButton type="button" onClick={() => submitted++}>
        Create room
      </PokerSubmitButton>,
    );
    fireEvent.click(page.getByRole("button", { name: "Create room" }), {
      detail: 1,
    });
    expect(submitted).toBe(1);
    expect(instances).toHaveLength(1);
    expect(instances[0]!.src).toBe("/sounds/planning-poker/aura-unleash.wav");
    expect(instances[0]!.played).toBe(1);
    page.unmount();
    expect(instances[0]!.paused).toBe(0);
    const controls = render(
      <>
        <SoundToggle />
        <PokerSubmitButton type="button">Join room</PokerSubmitButton>
      </>,
    );
    fireEvent.click(controls.getByRole("button", { name: "Sound: on" }));
    expect(instances[0]!.paused).toBeGreaterThan(0);
    fireEvent.click(controls.getByRole("button", { name: "Join room" }), {
      detail: 1,
    });
    expect(instances).toHaveLength(1);
  });

  it("plays only the persistent submit sound for Enter from a form input", () => {
    let clicked = 0;
    const page = render(
      <form>
        <PokerInput aria-label="Code" />
        <PokerSubmitButton
          type="submit"
          onClick={(event) => {
            event.preventDefault();
            clicked++;
          }}
        >
          Join room
        </PokerSubmitButton>
      </form>,
    );
    window.matchMedia = () => ({ matches: true }) as MediaQueryList;
    act(() => page.getByLabelText("Code").focus());
    fireEvent.keyDown(page.getByLabelText("Code"), { key: "Enter" });
    expect(instances).toHaveLength(0);
    fireEvent.click(page.getByRole("button", { name: "Join room" }), {
      detail: 0,
    });
    expect(clicked).toBe(1);
    expect(instances).toHaveLength(1);
    expect(instances[0]!.played).toBe(1);
  });
});
