interface EffectOptions {
  dur?: number;
  delay?: number;
  colors?: string[];
}

export class VfxCanvas {
  constructor(host: HTMLElement, options?: { z?: number; bleed?: number });
  dark: boolean;
  dispose(): void;
  impactFrame(
    x: number,
    y: number,
    options?: EffectOptions & { rMax?: number; spikes?: number },
  ): void;
  ring(
    x: number,
    y: number,
    options?: EffectOptions & {
      r0?: number;
      r1?: number;
      color?: string;
      outerColor?: string;
      width?: number;
      aspect?: number;
      tilt?: number;
    },
  ): void;
  sparks(
    x: number,
    y: number,
    options?: EffectOptions & {
      n?: number;
      speed?: number;
      size?: number;
      gravity?: number;
      debris?: boolean;
    },
  ): void;
  bolt(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    options?: EffectOptions & {
      width?: number;
      jag?: number;
      midColor?: string;
      outerColor?: string;
      outerColorDark?: string;
    },
  ): void;
  slash(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    options?: EffectOptions & {
      bend?: number;
      width?: number;
      color?: string;
      midColor?: string;
    },
  ): void;
  glint(
    x: number,
    y: number,
    options?: EffectOptions & { r?: number; color?: string },
  ): void;
  hexShatter(
    x: number,
    y: number,
    radius?: number,
    options?: EffectOptions,
  ): void;
}
