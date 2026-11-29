export class AuraLayer {
  constructor(
    parent: HTMLElement,
    options?: {
      mode?: string;
      palette?: string;
      height?: number;
      speed?: number;
      z?: number;
      quality?: number;
    },
  );
  cv: HTMLCanvasElement;
  dark: boolean;
  setPalette(name: string): void;
  place(
    x: number,
    y: number,
    width: number,
    height: number,
    box: { cx: number; cy: number; hw: number; hh: number; r: number },
  ): void;
  snap(value: number): void;
  render(now: number, delta: number): void;
}
