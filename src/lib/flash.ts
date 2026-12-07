import { useEffect, useState } from "react";

// A one-shot message carried across a navigation, e.g. "the host closed the
// room" shown on the home screen after a player is sent back.
let current: string | null = null;
const listeners = new Set<(message: string | null) => void>();

export function setFlashMessage(message: string) {
  current = message;
  listeners.forEach((listener) => listener(current));
}

export function clearFlashMessage() {
  current = null;
  listeners.forEach((listener) => listener(current));
}

export function useFlashMessage() {
  const [message, setMessage] = useState<string | null>(current);

  useEffect(() => {
    const listener = (next: string | null) => setMessage(next);

    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }, []);

  return { message, clear: clearFlashMessage };
}
