import { useVoteSound } from "../hooks/useVoteSound";

export const SoundToggle = () => {
  const { isSoundEnabled, toggleSound } = useVoteSound();
  return (
    <button
      type="button"
      aria-pressed={isSoundEnabled}
      onClick={toggleSound}
      className="border-border bg-card text-foreground focus-visible:ring-ring min-h-9 border-2 px-3 text-xs focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      Sound: {isSoundEnabled ? "on" : "off"}
    </button>
  );
};
