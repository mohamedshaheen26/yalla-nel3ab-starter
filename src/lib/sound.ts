import { useEffect, useState } from "react";

import { readString, writeString } from "@/lib/storage";

const SOUND_STORAGE_KEY = "soundEffects";

// Sound is on until the player turns it off, the way the settings row shows it.
let current = readString(SOUND_STORAGE_KEY) !== "off";
const listeners = new Set<() => void>();

function publish() {
  listeners.forEach((listener) => listener());
}

// What anything that plays a sound has to check first. Nothing in the app plays
// one yet, so this is the switch waiting for the first sound.
export function soundEffectsEnabled() {
  return current;
}

export function useSoundEffects() {
  const [, bump] = useState(0);

  useEffect(() => {
    const listener = () => bump((value) => value + 1);

    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }, []);

  return {
    enabled: current,
    toggle() {
      current = !current;
      writeString(SOUND_STORAGE_KEY, current ? "on" : "off");
      publish();
    },
  };
}
