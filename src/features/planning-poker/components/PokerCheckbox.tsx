import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useVoteSound } from "../hooks/useVoteSound";
import { AURA_THEMES, useAuraTheme } from "../lib/aura-theme";

type ImpactCanvas = InstanceType<
  typeof import("../lib/aura-clash/vfx-engine.js").VfxCanvas
>;

export const PokerCheckbox = ({
  onCheckedChange,
  guardCrush = false,
  ...props
}: ComponentPropsWithoutRef<typeof Checkbox> & { guardCrush?: boolean }) => {
  const hostRef = useRef<HTMLSpanElement>(null);
  const fxRef = useRef<ImpactCanvas | null>(null);
  const activeRef = useRef(false);
  const { playCheckboxSound } = useVoteSound();
  const theme = useAuraTheme();

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      fxRef.current?.dispose();
      fxRef.current = null;
    };
  }, []);

  const animate = async (checked: boolean) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = hostRef.current;
    if (!host) return;
    try {
      const { VfxCanvas } = await import("../lib/aura-clash/vfx-engine.js");
      if (!activeRef.current || hostRef.current !== host) return;
      const fx = (fxRef.current ??= new VfxCanvas(host, { z: 10, bleed: 96 }));
      fx.dark = document.documentElement.classList.contains("dark");
      const x = host.clientWidth / 2;
      const y = host.clientHeight / 2;
      const colors = AURA_THEMES[theme];
      if (checked) {
        if (guardCrush) {
          fx.hexShatter(x, y, 24, { dur: 700 });
          fx.ring(x, y, {
            r0: 10,
            r1: 68,
            dur: 340,
            color: "#ffcf38",
            outerColor: "#e8194a",
            width: 7,
          });
          fx.slash(x - 30, y + 18, x + 48, y - 34, {
            dur: 270,
            bend: -16,
            width: 15,
            color: "#ffbe2e",
            midColor: "#ffffff",
          });
          for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2 + 0.55;
            const distance = 58 + Math.random() * 24;
            const isRed = i % 2 === 0;
            fx.bolt(
              x,
              y,
              x + Math.cos(angle) * distance,
              y + Math.sin(angle) * distance,
              {
                dur: 250,
                width: 2.4,
                jag: 0.28,
                midColor: isRed ? "#ffdf80" : "#80f4ff",
                outerColor: isRed ? "#e8194a" : "#2458ff",
                outerColorDark: isRed ? "#ff3a6e" : "#38ecff",
              },
            );
          }
          fx.sparks(x, y, {
            n: 20,
            speed: 230,
            dur: 480,
            colors: ["#58ecff", "#ffbe2e", "#ff3a6e", "#ffffff"],
            size: 3.8,
          });
          return;
        }
        fx.glint(x, y, { r: 32, dur: 300, color: colors.secondary });
        fx.ring(x, y, {
          r0: 8,
          r1: 52,
          dur: 340,
          color: colors.light,
          outerColor: colors.primary,
          width: 5,
        });
        fx.sparks(x, y, {
          n: 18,
          speed: 215,
          dur: 420,
          colors: [...colors.sparks],
          size: 3.4,
        });
      } else {
        fx.sparks(x, y, {
          n: 8,
          speed: 95,
          dur: 360,
          colors: [colors.primary, colors.secondary],
          gravity: -35,
          size: 2.6,
        });
      }
    } catch {
      // Checkbox behavior is independent of the optional effect.
    }
  };

  return (
    <span
      ref={hostRef}
      className={
        guardCrush
          ? "poker-golden-checkbox relative inline-flex shrink-0"
          : "relative inline-flex shrink-0"
      }
    >
      <Checkbox
        {...props}
        onCheckedChange={(checked) => {
          onCheckedChange?.(checked);
          const isChecked = checked === true;
          playCheckboxSound(isChecked, guardCrush);
          void animate(isChecked);
        }}
      />
      {guardCrush && (
        <svg
          className="poker-crystal-guard"
          viewBox="0 0 64 64"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="poker-guard-crystal"
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop offset="0" stopColor="#bafaff" stopOpacity=".7" />
              <stop offset=".45" stopColor="#2aceff" stopOpacity=".5" />
              <stop offset="1" stopColor="#424ee8" stopOpacity=".65" />
            </linearGradient>
          </defs>
          <path
            d="M32 7 54 19.5 54 44.5 32 57 10 44.5 10 19.5Z"
            fill="url(#poker-guard-crystal)"
            stroke="#161224"
            strokeWidth="2.6"
          />
          <path
            d="M32 7V57M10 19.5 54 44.5M54 19.5 10 44.5M32 18 44 25 44 39 32 46 20 39 20 25Z"
            fill="none"
            stroke="#eaffff"
            strokeOpacity=".8"
            strokeWidth="1.4"
          />
        </svg>
      )}
      {guardCrush && (
        <span className="poker-guard-crush-sfx" aria-hidden="true">
          パリンッ!!
        </span>
      )}
      {guardCrush && (
        <svg
          className="poker-golden-check"
          viewBox="0 0 54 54"
          aria-hidden="true"
        >
          <path className="poker-golden-check-ink" d="M11 29 L22 41 L47 6" />
          <path className="poker-golden-check-hot" d="M11 29 L22 41 L47 6" />
          <path className="poker-golden-check-core" d="M11 29 L22 41 L47 6" />
        </svg>
      )}
    </span>
  );
};
