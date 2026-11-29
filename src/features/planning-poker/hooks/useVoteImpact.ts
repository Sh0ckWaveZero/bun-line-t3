import { useEffect, useRef } from "react";
import { AURA_THEMES, useAuraTheme } from "../lib/aura-theme";

type ImpactCanvas = InstanceType<
  typeof import("../lib/aura-clash/vfx-engine.js").VfxCanvas
>;

export const useVoteImpact = () => {
  const deckRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<ImpactCanvas | null>(null);
  const activeRef = useRef(false);
  const theme = useAuraTheme();

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      canvasRef.current?.dispose();
      canvasRef.current = null;
    };
  }, []);

  const playImpact = async (button: HTMLButtonElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const deck = deckRef.current;
    if (!deck) return;

    try {
      const { VfxCanvas } = await import("../lib/aura-clash/vfx-engine.js");
      if (!activeRef.current || deckRef.current !== deck || !button.isConnected)
        return;
      const fx = (canvasRef.current ??= new VfxCanvas(deck, {
        z: 10,
        bleed: 128,
      }));
      const deckRect = deck.getBoundingClientRect();
      const cardRect = button.getBoundingClientRect();
      const x = cardRect.left - deckRect.left + cardRect.width / 2;
      const y = cardRect.top - deckRect.top + cardRect.height / 2;
      fx.dark = document.documentElement.classList.contains("dark");
      const colors = AURA_THEMES[theme];
      fx.impactFrame(x, y, {
        rMax: 75,
        spikes: 20,
        dur: 370,
        colors: [...colors.sparks],
      });
      fx.ring(x, y, {
        r0: 18,
        r1: 85,
        dur: 400,
        color: colors.light,
        outerColor: colors.primary,
        width: 6,
        delay: 45,
      });
      fx.sparks(x, y, {
        n: 18,
        speed: 220,
        dur: 580,
        debris: true,
        size: 4,
        colors: [...colors.sparks],
        delay: 45,
      });
    } catch {
      // Voting remains available if the optional visual effect cannot load.
    }
  };

  return { deckRef, playImpact };
};
