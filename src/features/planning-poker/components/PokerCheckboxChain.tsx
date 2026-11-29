import { useEffect, useRef, type ReactNode } from "react";
import { AURA_THEMES, useAuraTheme } from "../lib/aura-theme";
import { observeSize } from "../lib/observe-size";

type AuraLayer = InstanceType<
  typeof import("../lib/aura-clash/aura-gl.js").AuraLayer
>;

export const PokerCheckboxChain = ({
  isComplete,
  children,
}: {
  isComplete: boolean;
  children: ReactNode;
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<AuraLayer | null>(null);
  const theme = useAuraTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
    layerRef.current?.setPalette(AURA_THEMES[theme].palette);
  }, [theme]);

  useEffect(() => {
    const host = hostRef.current;
    if (
      !host ||
      !isComplete ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let cancelled = false;
    let frame = 0;
    let stopObserving = () => {};
    let aura: AuraLayer | null = null;
    let fx: InstanceType<
      typeof import("../lib/aura-clash/vfx-engine.js").VfxCanvas
    > | null = null;

    const start = async () => {
      try {
        const [{ AuraLayer }, { VfxCanvas }] = await Promise.all([
          import("../lib/aura-clash/aura-gl.js"),
          import("../lib/aura-clash/vfx-engine.js"),
        ]);
        if (cancelled || !host.isConnected) return;
        aura = new AuraLayer(host, {
          mode: "kiAura",
          palette: AURA_THEMES[themeRef.current].palette,
          height: 54,
          speed: 1.5,
          z: 0,
        });
        layerRef.current = aura;
        aura.snap(1);
        const place = () => {
          if (!aura) return;
          const width = host.clientWidth;
          const height = host.clientHeight;
          aura.place(-28, -70, width + 56, height + 90, {
            cx: width / 2 + 28,
            cy: height / 2 + 70,
            hw: width / 2,
            hh: height / 2,
            r: 12,
          });
        };
        place();
        stopObserving = observeSize(host, place);

        fx = new VfxCanvas(host, { z: 10, bleed: 128 });
        fx.dark = document.documentElement.classList.contains("dark");
        const boxes = host.querySelectorAll<HTMLElement>('[role="checkbox"]');
        const bounds = host.getBoundingClientRect();
        const first = boxes[0]?.getBoundingClientRect();
        const second = boxes[1]?.getBoundingClientRect();
        const colors = AURA_THEMES[themeRef.current];
        if (first && second) {
          const x1 = first.left - bounds.left + first.width / 2;
          const y1 = first.top - bounds.top + first.height / 2;
          const x2 = second.left - bounds.left + second.width / 2;
          const y2 = second.top - bounds.top + second.height / 2;
          fx.bolt(x2, y2, x1, y1, {
            dur: 360,
            width: 3.6,
            jag: 0.26,
            midColor: colors.light,
            outerColor: colors.primary,
            outerColorDark: colors.secondary,
          });
          fx.bolt(x1, y1, host.clientWidth - 30, 0, {
            dur: 390,
            width: 3.4,
            jag: 0.24,
            midColor: "#ffffff",
            outerColor: colors.primary,
            outerColorDark: colors.secondary,
          });
        }
        fx.sparks(host.clientWidth - 30, 0, {
          n: 28,
          speed: 240,
          dur: 580,
          colors: [...colors.sparks],
          debris: true,
          size: 4.2,
        });

        let previous = performance.now();
        const render = (now: number) => {
          if (cancelled || !aura) return;
          try {
            aura.dark = document.documentElement.classList.contains("dark");
            aura.render(
              now,
              Math.min(0.05, Math.max(0.001, (now - previous) / 1000)),
            );
            previous = now;
            frame = requestAnimationFrame(render);
          } catch {
            stopObserving();
            aura.cv.remove();
            aura = null;
            layerRef.current = null;
          }
        };
        frame = requestAnimationFrame(render);
      } catch {
        stopObserving();
        fx?.dispose();
        aura?.cv.remove();
        layerRef.current = null;
        // The controls remain usable when the optional effect cannot load.
      }
    };
    void start();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      stopObserving();
      fx?.dispose();
      aura?.cv.remove();
      layerRef.current = null;
    };
  }, [isComplete]);

  return (
    <div
      ref={hostRef}
      role="group"
      aria-label="Room options"
      data-aura-theme={theme}
      data-chain-active={isComplete}
      className="poker-checkbox-chain"
    >
      {isComplete && (
        <span className="poker-chain-banner" aria-hidden="true">
          ALL CLEAR · 2× CHAIN
        </span>
      )}
      <span className="sr-only" aria-live="polite">
        {isComplete ? "Both room options selected" : ""}
      </span>
      {children}
    </div>
  );
};
