import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";
import { useAuth } from "@/providers/AuthProvider";

export type CurrentRoom = {
  id: string;
  code: string;
  status: string;
};

// The room the player is sitting in right now, if any. A player can only be on
// one roster at a time, so the home page uses this to say so and to keep him
// from opening a second room or joining another one on top of the first.
export function useCurrentRoom() {
  const { user } = useAuth();
  const [room, setRoom] = useState<CurrentRoom | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setRoom(null);
      return;
    }

    let active = true;
    setLoading(true);

    void (async () => {
      const { data, error } = await supabase
        .from("room_players")
        .select("room_id, joined_at, rooms(id, code, status, closed_at)")
        .eq("user_id", user.id)
        // The newest seat wins, so a stale row in an old room cannot speak for
        // the room he is in now.
        .order("joined_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;

      if (error) {
        // A failed check must not block the page: the worst case is the buttons
        // stay live and the room itself turns the player away.
        console.warn("Could not read the current room:", error.message ?? error);
        setRoom(null);
        setLoading(false);
        return;
      }

      const joined = (data as { rooms?: (CurrentRoom & { closed_at?: string | null }) | null } | null)
        ?.rooms;
      const record = Array.isArray(joined) ? joined[0] : joined;

      // A room the host closed is not a room he is sitting in.
      setRoom(
        record && !record.closed_at
          ? { id: record.id, code: record.code, status: record.status }
          : null,
      );
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [user]);

  return { room, loading };
}
