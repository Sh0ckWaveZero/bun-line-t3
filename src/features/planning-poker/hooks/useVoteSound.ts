import { useEffect, useRef, useSyncExternalStore } from "react";

const SOUND_KEY = "planning-poker:sound-enabled";
const SOUND_URL = "/sounds/planning-poker/aura-unleash.wav";
const listeners = new Set<() => void>();
let fallbackEnabled = true;
let useFallback = false;
let submitAudio: HTMLAudioElement | null = null;

const readSoundEnabled = () => {
  if (useFallback) return fallbackEnabled;
  try {
    return localStorage.getItem(SOUND_KEY) !== "false";
  } catch {
    return fallbackEnabled;
  }
};

const subscribeSound = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

const saveSoundEnabled = (enabled: boolean) => {
  fallbackEnabled = enabled;
  if (!enabled) {
    submitAudio?.pause();
    submitAudio = null;
  }
  try {
    localStorage.setItem(SOUND_KEY, String(enabled));
    useFallback = false;
  } catch {
    useFallback = true;
  }
  listeners.forEach((listener) => listener());
};

// Submit sounds can finish after navigation unmounts the current page.
export const playPokerSubmitSound = () => {
  if (!readSoundEnabled()) return;
  try {
    submitAudio?.pause();
    const audio = new Audio(SOUND_URL);
    submitAudio = audio;
    audio.volume = 0.72;
    audio.playbackRate = 1.04;
    audio.preservesPitch = false;
    const release = () => {
      if (submitAudio === audio) submitAudio = null;
    };
    audio.onended = release;
    audio.onerror = release;
    void audio.play().catch(release);
  } catch {
    submitAudio = null;
  }
};

export const useVoteSound = () => {
  const isSoundEnabled = useSyncExternalStore(
    subscribeSound,
    readSoundEnabled,
    () => true,
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const parryRef = useRef<HTMLAudioElement | null>(null);
  const chainRef = useRef<HTMLAudioElement | null>(null);
  const toneRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current?.removeAttribute("src");
      audioRef.current?.load();
      audioRef.current = null;
      parryRef.current?.pause();
      parryRef.current?.removeAttribute("src");
      parryRef.current?.load();
      parryRef.current = null;
      chainRef.current?.pause();
      chainRef.current?.removeAttribute("src");
      chainRef.current?.load();
      chainRef.current = null;
      void toneRef.current?.close().catch(() => {});
      toneRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isSoundEnabled) {
      audioRef.current?.pause();
      parryRef.current?.pause();
      chainRef.current?.pause();
      submitAudio?.pause();
      submitAudio = null;
    }
  }, [isSoundEnabled]);

  const toggleSound = () => {
    const enabled = !isSoundEnabled;
    if (!enabled) {
      audioRef.current?.pause();
      parryRef.current?.pause();
      chainRef.current?.pause();
    }
    saveSoundEnabled(enabled);
  };

  const playSound = () => {
    if (!isSoundEnabled) return;
    try {
      // Aura Clash's button uses lv3-max-alt at volume 0.72 and playback rate 1.04.
      const audio = (audioRef.current ??= new Audio(SOUND_URL));
      audio.volume = 0.72;
      audio.playbackRate = 1.04;
      audio.preservesPitch = false;
      audio.currentTime = 0;
      void audio.play().catch(() => {});
    } catch {
      // Audio is optional and must not interfere with voting.
    }
  };

  const playTypingSound = (count: number) => {
    if (!isSoundEnabled) return;
    try {
      const audio = (toneRef.current ??= new AudioContext());
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      // Aura Clash's comboTick notes and envelope.
      const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
      const semitone = scale[(count - 1) % scale.length] ?? 0;
      const frequency = 440 * 2 ** (semitone / 12) * (count > 11 ? 1.25 : 1);
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const now = audio.currentTime;
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(
        frequency * 1.12,
        now + 0.055,
      );
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.095);
    } catch {
      // Typing remains available if audio is unavailable.
    }
  };

  const playCheckboxSound = (checked: boolean, guardCrush = false) => {
    if (!isSoundEnabled) return;
    try {
      if (checked) {
        // Aura Clash's perfect parry sample and volume.
        const audio = (parryRef.current ??= new Audio(
          guardCrush
            ? "/sounds/planning-poker/aura-guard-crush.wav"
            : "/sounds/planning-poker/aura-parry.wav",
        ));
        audio.volume = guardCrush ? 0.9 : 0.84;
        audio.currentTime = 0;
        void audio.play().catch(() => {});
        return;
      }
      // Aura Clash's synthesized puff for unchecking.
      const audio = (toneRef.current ??= new AudioContext());
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      const now = audio.currentTime;
      const noise = audio.createBuffer(
        1,
        Math.ceil(audio.sampleRate * 0.25),
        audio.sampleRate,
      );
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = audio.createBufferSource();
      source.buffer = noise;
      const filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + 0.22);
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      source.connect(filter).connect(gain).connect(audio.destination);
      source.start(now);
      source.stop(now + 0.25);
    } catch {
      // A failed sound must not block the checkbox.
    }
  };

  const playChainSound = () => {
    if (!isSoundEnabled) return;
    try {
      const audio = (chainRef.current ??= new Audio(
        "/sounds/planning-poker/aura-chain.wav",
      ));
      audio.volume = 0.94;
      audio.currentTime = 0;
      void audio.play().catch(() => {});
    } catch {
      // Audio is optional and must not block the form.
    }
  };

  const stopChainSound = () => chainRef.current?.pause();

  return {
    isSoundEnabled,
    toggleSound,
    playSound,
    playTypingSound,
    playCheckboxSound,
    playChainSound,
    stopChainSound,
  };
};
