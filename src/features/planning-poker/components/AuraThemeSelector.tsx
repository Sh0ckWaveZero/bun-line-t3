import {
  AURA_THEMES,
  setAuraTheme,
  useAuraTheme,
  type AuraTheme,
} from "../lib/aura-theme";
const choices: AuraTheme[] = ["arcane", "thunder", "solar"];

export const AuraThemeSelector = () => {
  const current = useAuraTheme();
  return (
    <div
      role="group"
      aria-label="Effect theme"
      className="flex flex-wrap justify-center gap-2"
    >
      {choices.map((theme) => (
        <button
          key={theme}
          type="button"
          aria-pressed={current === theme}
          onPointerDown={(event) => {
            const active = document.activeElement;
            if (
              active?.tagName === "INPUT" ||
              active?.tagName === "TEXTAREA" ||
              (active instanceof HTMLElement && active.isContentEditable)
            ) {
              event.preventDefault();
            }
          }}
          onClick={() => setAuraTheme(theme)}
          className="border-border focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground min-h-9 border-2 px-3 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {AURA_THEMES[theme].label}
        </button>
      ))}
    </div>
  );
};
