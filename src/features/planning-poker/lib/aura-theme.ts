import { useSyncExternalStore } from "react";

export const AURA_THEMES = {
  arcane: {
    label: "Arcane",
    palette: "arcane",
    primary: "#a84dff",
    secondary: "#f056ff",
    light: "#f0c4ff",
    sparks: ["#a84dff", "#f056ff", "#e4b6ff", "#ffffff"],
  },
  thunder: {
    label: "Thunder",
    palette: "volt",
    primary: "#24f0ff",
    secondary: "#ffca2c",
    light: "#c2fcff",
    sparks: ["#24f0ff", "#ffca2c", "#98f8ff", "#ffffff"],
  },
  solar: {
    label: "Solar",
    palette: "solar",
    primary: "#ff3454",
    secondary: "#ffbe2e",
    light: "#ffe0a8",
    sparks: ["#ff3454", "#ffbe2e", "#ff8c42", "#ffffff"],
  },
} as const;

export type AuraTheme = keyof typeof AURA_THEMES;
const STORAGE_KEY = "planning-poker:aura-theme";
const listeners = new Set<() => void>();
let fallback: AuraTheme = "arcane";
let useFallback = false;

const readTheme = (): AuraTheme => {
  if (useFallback) return fallback;
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "thunder" || value === "solar" ? value : "arcane";
  } catch {
    return fallback;
  }
};

const subscribeTheme = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

export const setAuraTheme = (theme: AuraTheme) => {
  fallback = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
    useFallback = false;
  } catch {
    useFallback = true;
  }
  listeners.forEach((listener) => listener());
};

export const useAuraTheme = (): AuraTheme =>
  useSyncExternalStore<AuraTheme>(subscribeTheme, readTheme, () => "arcane");
