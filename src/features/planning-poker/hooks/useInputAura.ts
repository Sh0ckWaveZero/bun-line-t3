import { useCallback, useEffect, useRef } from "react";
import { AURA_THEMES, type AuraTheme } from "../lib/aura-theme";
import { observeSize } from "../lib/observe-size";

type AuraLayer = InstanceType<
  typeof import("../lib/aura-clash/aura-gl.js").AuraLayer
>;

interface AuraSession {
  frame: number;
  canvas: HTMLCanvasElement;
  stopObserving: () => void;
  layer: AuraLayer;
}

export const useInputAura = (theme: AuraTheme) => {
  const sessionRef = useRef<AuraSession | null>(null);
  const generationRef = useRef(0);
  const themeRef = useRef(theme);

  const stopAura = useCallback(() => {
    generationRef.current++;
    const session = sessionRef.current;
    if (!session) return;
    cancelAnimationFrame(session.frame);
    session.stopObserving();
    session.canvas.remove();
    sessionRef.current = null;
  }, []);

  useEffect(() => stopAura, [stopAura]);
  useEffect(() => {
    themeRef.current = theme;
    sessionRef.current?.layer.setPalette(AURA_THEMES[theme].palette);
  }, [theme]);

  const startAura = async (host: HTMLElement, input: HTMLInputElement) => {
    stopAura();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const generation = generationRef.current;
    let canvas: HTMLCanvasElement | undefined;
    try {
      const { AuraLayer } = await import("../lib/aura-clash/aura-gl.js");
      if (
        generation !== generationRef.current ||
        !host.isConnected ||
        document.activeElement !== input
      )
        return;
      const aura = new AuraLayer(host, {
        mode: "kiAura",
        palette: AURA_THEMES[themeRef.current].palette,
        height: 54,
        speed: 1.5,
        z: 1,
      });
      canvas = aura.cv;
      aura.dark = document.documentElement.classList.contains("dark");
      aura.snap(1);
      const place = () => {
        const width = input.offsetWidth;
        const height = input.offsetHeight;
        aura.place(-28, -82, width + 56, height + 102, {
          cx: 28 + width / 2,
          cy: 82 + height / 2,
          hw: width / 2,
          hh: height / 2,
          r: 12,
        });
      };
      place();
      const session: AuraSession = {
        frame: 0,
        canvas: aura.cv,
        stopObserving: () => {},
        layer: aura,
      };
      sessionRef.current = session;
      session.stopObserving = observeSize(host, place);
      let previous = performance.now();
      const render = (now: number) => {
        if (sessionRef.current !== session) return;
        try {
          aura.dark = document.documentElement.classList.contains("dark");
          aura.render(
            now,
            Math.min(0.05, Math.max(0.001, (now - previous) / 1000)),
          );
          previous = now;
          session.frame = requestAnimationFrame(render);
        } catch {
          stopAura();
        }
      };
      session.frame = requestAnimationFrame(render);
    } catch {
      stopAura();
      canvas?.remove();
    }
  };

  return { startAura, stopAura };
};
