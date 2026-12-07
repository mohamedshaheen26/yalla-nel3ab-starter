import { defaultAvatarKey } from "@/lib/avatar";
import { supabase } from "@/lib/supabase";

/**
 * The avatar each of these accounts picked, keyed by user id.
 *
 * An account that has not picked one gets the stable default for its id, so a
 * list of players never draws the empty silhouette. A read that fails keeps
 * those defaults instead of failing the screen it was filling.
 */
export async function avatarKeysFor(userIds: string[]): Promise<Map<string, string>> {
  const keys = new Map<string, string>();

  const ids = Array.from(new Set(userIds.filter((id) => Boolean(id))));

  ids.forEach((id) => keys.set(id, defaultAvatarKey(id)));

  if (ids.length === 0) return keys;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, avatar_key")
    .in("id", ids);

  if (error) {
    console.warn("Could not load the players' avatars:", error.message);

    return keys;
  }

  (data ?? []).forEach((row) => {
    const id = row.id as string;
    const key = row.avatar_key as string | null;

    if (key) keys.set(id, key);
  });

  return keys;
}
