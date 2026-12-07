import { useEffect, useState } from "react";

import { readString, writeString } from "@/lib/storage";
import { supabase } from "@/lib/supabase";
import { isAvatarKey, type AvatarKey } from "@/ui/Avatar";

const AVATAR_STORAGE_KEY = "avatar";

let current = readString(AVATAR_STORAGE_KEY);
const listeners = new Set<() => void>();

function publish() {
  listeners.forEach((listener) => listener());
}

// The avatar a player picked lives on their account, so it follows them to
// another device, and is mirrored on this one so it is there before the first
// query comes back.
function setCurrent(key: AvatarKey) {
  current = key;
  writeString(AVATAR_STORAGE_KEY, key);
  publish();
}

// The avatar given to an account that has none: one of the four, picked from
// the id, so it never changes for that account.
export function defaultAvatarKey(id: string) {
  let hash = 0;

  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) | 0;
  }

  return `avatar-${1 + (Math.abs(hash) % 4)}` as AvatarKey;
}

// Take the avatar the account carries. Anything that is not one of the four
// leaves the pick already on this device alone.
export function applyProfileAvatar(key: unknown) {
  if (isAvatarKey(key)) setCurrent(key);
}

// The pick is written as soon as it is made, so the account carries it without a
// second step. A write that fails says so, rather than leaving the player
// thinking the avatar is saved.
export async function saveAvatarForUser(userId: string, key: AvatarKey) {
  const { error } = await supabase
    .from("profiles")
    .update({ avatar_key: key })
    .eq("id", userId);

  if (error) {
    console.warn("Could not save the avatar:", error.message);
    return false;
  }

  return true;
}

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
      setCurrent(next);
    },
  };
}
