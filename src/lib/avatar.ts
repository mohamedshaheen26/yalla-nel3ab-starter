import { readString, writeString } from "@/lib/storage";
import { useEffect, useState } from "react";

import { isAvatarKey, type AvatarKey } from "@/ui/Avatar";

const AVATAR_STORAGE_KEY = "avatar";

let current = readString(AVATAR_STORAGE_KEY);
const listeners = new Set<() => void>();

function publish() {
  listeners.forEach((listener) => listener());
}

// The picked avatar is a small local preference: it stays on the device and is
// shared by the header and the profile screen through this one store.
export function useAvatar() {
  const [, bump] = useState(0);

  useEffect(() => {
    const listener = () => bump((value) => value + 1);

    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }, []);

  const avatarKey: AvatarKey | null = isAvatarKey(current) ? current : null;

  return {
    avatarKey,
    setAvatarKey(next: AvatarKey) {
      current = next;
      writeString(AVATAR_STORAGE_KEY, next);
      publish();
    },
  };
}
