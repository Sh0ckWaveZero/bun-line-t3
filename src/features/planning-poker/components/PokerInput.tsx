import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { useVoteSound } from "../hooks/useVoteSound";
import { useInputAura } from "../hooks/useInputAura";
import { AURA_THEMES, useAuraTheme } from "../lib/aura-theme";

type ImpactCanvas = InstanceType<
  typeof import("../lib/aura-clash/vfx-engine.js").VfxCanvas
>;

export const PokerInput = ({
  onFocus,
  onBlur,
  onInput,
  onKeyDown,
  ...props
}: ComponentProps<typeof Input>) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<ImpactCanvas | null>(null);
  const activeRef = useRef(false);
  const countRef = useRef(0);
  const [count, setCount] = useState(0);
  const { playSound, playTypingSound } = useVoteSound();
  const theme = useAuraTheme();
  const { startAura, stopAura } = useInputAura(theme);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      fxRef.current?.dispose();
      fxRef.current = null;
    };
  }, []);

  const animate = async (
    kind: "focus" | "type" | "enter",
    input: HTMLInputElement,
  ) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = hostRef.current;
    if (!host) return;
    try {
      const { VfxCanvas } = await import("../lib/aura-clash/vfx-engine.js");
      if (!activeRef.current || hostRef.current !== host || !input.isConnected)
        return;
      const fx = (fxRef.current ??= new VfxCanvas(host, { z: 7, bleed: 96 }));
      fx.dark = document.documentElement.classList.contains("dark");
      const width = input.offsetWidth;
      const height = input.offsetHeight;
      const y = height / 2;
      const colors = AURA_THEMES[theme];
      if (kind === "focus") {
        fx.ring(width / 2, y, {
          r0: 28,
          r1: 100,
          dur: 320,
          color: colors.light,
          outerColor: colors.primary,
          width: 5,
          aspect: 0.34,
        });
      } else if (kind === "type") {
        const measure = document.createElement("canvas").getContext("2d");
        const style = getComputedStyle(input);
        if (measure)
          measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const text = input.value.slice(
          0,
          input.selectionStart ?? input.value.length,
        );
        const x = Math.max(
          12,
          Math.min(
            width - 12,
            12 + (measure?.measureText(text).width ?? 0) - input.scrollLeft,
          ),
        );
        fx.glint(x, y, { r: 17, dur: 185, color: colors.light });
        fx.sparks(x, y, {
          n: 7,
          speed: 145,
          dur: 270,
          colors: [...colors.sparks],
          gravity: 55,
          size: 2.8,
        });
      } else {
        fx.impactFrame(width / 2, y, {
          rMax: 90,
          spikes: 26,
          dur: 390,
          colors: [...colors.sparks],
        });
        fx.ring(width / 2, y, {
          r0: 24,
          r1: 120,
          dur: 400,
          color: colors.light,
          outerColor: colors.primary,
          width: 8,
          aspect: 0.36,
        });
        fx.slash(-14, y + 8, width + 14, y - 10, {
          dur: 280,
          bend: -16,
          width: 15,
          color: colors.primary,
          midColor: colors.secondary,
        });
      }
    } catch {
      // Input remains usable when the optional effect cannot load.
    }
  };

  return (
    <div
      ref={hostRef}
      data-aura-theme={theme}
      className="poker-aura-input relative w-full min-w-0"
    >
      <span className="poker-aura-pebbles" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      {count > 0 && (
        <span aria-hidden="true" className="poker-aura-combo">
          <span>COMBO</span> <strong>{String(count).padStart(2, "0")}</strong>{" "}
          <span>HITS!</span>
        </span>
      )}
      <Input
        {...props}
        onFocus={(event) => {
          if (hostRef.current)
            void startAura(hostRef.current, event.currentTarget);
          void animate("focus", event.currentTarget);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          stopAura();
          onBlur?.(event);
        }}
        onInput={(event) => {
          const input = event.currentTarget;
          countRef.current = input.value
            ? Math.min(99, countRef.current + 1)
            : 0;
          setCount(countRef.current);
          if (countRef.current) {
            playTypingSound(countRef.current);
            void animate("type", input);
          }
          onInput?.(event);
        }}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.nativeEvent.isComposing &&
            !event.repeat
          ) {
            const submit = event.currentTarget.form?.querySelector(
              "button[data-poker-submit-sound]:not(:disabled)",
            );
            if (!submit) playSound();
            void animate("enter", event.currentTarget);
          }
          onKeyDown?.(event);
        }}
      />
    </div>
  );
};
