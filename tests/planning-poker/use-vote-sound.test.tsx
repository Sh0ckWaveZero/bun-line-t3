import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import "../setup";
import { act, cleanup, renderHook } from "@testing-library/react";
import { useVoteSound } from "@/features/planning-poker/hooks/useVoteSound";

describe("vote sound", () => {
  const originalAudio = globalThis.Audio;
  let instances: FakeAudio[];
  class FakeAudio {
    currentTime = 0;
    volume = 1;
    playbackRate = 1;
    preservesPitch = true;
    played = 0;
    paused = 0;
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
    removeAttribute() {
      this.src = "";
    }
    load() {}
  }

  beforeEach(() => {
    localStorage.clear();
    instances = [];
    globalThis.Audio = FakeAudio as unknown as typeof Audio;
  });
  afterEach(() => {
    cleanup();
    globalThis.Audio = originalAudio;
    localStorage.clear();
  });

  it("plays the original sample, remembers mute, and stops on unmount", () => {
    const first = renderHook(() => useVoteSound());
    act(() => first.result.current.playSound());
    const audio = instances[0]!;
    expect(audio.src).toBe("/sounds/planning-poker/aura-unleash.wav");
    expect(audio.volume).toBe(0.72);
    expect(audio.playbackRate).toBe(1.04);
    expect(audio.preservesPitch).toBe(false);
    expect(audio.played).toBe(1);
    act(() => first.result.current.toggleSound());
    expect(audio.paused).toBeGreaterThan(0);
    expect(localStorage.getItem("planning-poker:sound-enabled")).toBe("false");
    act(() => first.result.current.playSound());
    expect(audio.played).toBe(1);
    first.unmount();
    expect(audio.src).toBe("");

    const second = renderHook(() => useVoteSound());
    expect(second.result.current.isSoundEnabled).toBe(false);
    act(() => second.result.current.playSound());
    expect(instances).toHaveLength(1);
    act(() => second.result.current.toggleSound());
    act(() => second.result.current.playSound());
    expect(instances).toHaveLength(2);
    expect(instances[1]!.played).toBe(1);
  });

  it("uses the original parry sample for a checked box and respects mute", () => {
    const sound = renderHook(() => useVoteSound());
    act(() => sound.result.current.playCheckboxSound(true));
    expect(instances[0]!.src).toBe("/sounds/planning-poker/aura-parry.wav");
    expect(instances[0]!.volume).toBe(0.84);
    expect(instances[0]!.played).toBe(1);
    act(() => sound.result.current.toggleSound());
    expect(instances[0]!.paused).toBeGreaterThan(0);
    act(() => sound.result.current.playCheckboxSound(true));
    expect(instances[0]!.played).toBe(1);
  });

  it("uses the guard crush sample for a golden check", () => {
    const sound = renderHook(() => useVoteSound());
    act(() => sound.result.current.playCheckboxSound(true, true));
    expect(instances[0]!.src).toBe(
      "/sounds/planning-poker/aura-guard-crush.wav",
    );
    expect(instances[0]!.volume).toBe(0.9);
    expect(instances[0]!.played).toBe(1);
  });

  it("plays and stops the original chain sound and respects mute", () => {
    const sound = renderHook(() => useVoteSound());
    act(() => sound.result.current.playChainSound());
    expect(instances[0]!.src).toBe("/sounds/planning-poker/aura-chain.wav");
    expect(instances[0]!.volume).toBe(0.94);
    expect(instances[0]!.played).toBe(1);
    act(() => sound.result.current.stopChainSound());
    expect(instances[0]!.paused).toBeGreaterThan(0);
    act(() => sound.result.current.toggleSound());
    act(() => sound.result.current.playChainSound());
    expect(instances[0]!.played).toBe(1);
  });
});
