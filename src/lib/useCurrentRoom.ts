import { useCallback, useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";
import type { GameType } from "@/types/room";
import { useAuth } from "@/providers/AuthProvider";

export type CurrentRoom = {
  id: string;
  code: string;
  status: string;
  gameType?: GameType;
};

// The room the player is still in, if any. A player can only be on one roster at
// a time, so the home page uses this to say so and to keep him from opening a
// second room on top of the first.
//
// Being on a roster is not the same as being in a room: closing the app never
// leaves, so that row outlives the match and the evening. The database decides
// instead (my_live_room from room_lifecycle.sql): a room that is closed, over,
// or that nothing has happened in for half an hour is not a room he is in.
export function useCurrentRoom() {
  const { user } = useAuth();
  const [room, setRoom] = useState<CurrentRoom | null>(null);
  const [loading, setLoading] = useState(false);
  const userId = user?.id;

  // Reading the room again is what a page pulled down asks for: the room may
  // have been closed, or the half hour may have run out, since it last looked.
  const reload = useCallback(async () => {
    if (!userId) {
      setRoom(null);
      return;
    }

    setLoading(true);

    try {
      setRoom(await readLiveRoom(userId));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { room, loading, reload };
}

type LiveRoomRow = {
  room_id: string;
  room_code: string;
  room_status: string;
};

async function readLiveRoom(userId: string): Promise<CurrentRoom | null> {
  const { data, error } = await supabase.rpc("my_live_room");

  if (!error) {
    const row = (Array.isArray(data) ? data[0] : data) as LiveRoomRow | null | undefined;

    if (!row) return null;
    const { data: room } = await supabase.from("rooms").select("game_type").eq("id", row.room_id).maybeSingle();
    return { id: row.room_id, code: row.room_code, status: row.room_status, gameType: room?.game_type };
  }

  // A database that has not run room_lifecycle.sql has no such function. The
  // page then reads the room the way it always did, so it keeps working; the
  // room simply is not age-checked until that file is run.
  if (isMissingFunction(error)) return readRoomFromRoster(userId);

  // Any other failure must not block the page: the worst case is that the page
  // does not claim a room, and the room itself turns the player away.
  console.warn("Could not read the live room:", error.message ?? error);

  return null;
}

function isMissingFunction(error: { code?: string; message?: string }) {
  return (
    error.code === "PGRST202" ||
    error.code === "42883" ||
    /does not exist|schema cache|could not find the function/i.test(error.message ?? "")
  );
}

// The room the player is on the roster of, as the page read it before the
// staleness rule existed.
async function readRoomFromRoster(userId: string): Promise<CurrentRoom | null> {
  const { data, error } = await supabase
    .from("room_players")
    .select("room_id, joined_at, rooms(id, code, status, closed_at, game_type)")
    .eq("user_id", userId)
    // The newest seat wins, so a stale row in an old room cannot speak for the
    // room he is in now.
    .order("joined_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.warn("Could not read the current room:", error.message ?? error);

    return null;
  }

  const joined = (
    data as { rooms?: (CurrentRoom & { closed_at?: string | null; game_type?: GameType }) | null } | null
  )?.rooms;
  const record = Array.isArray(joined) ? joined[0] : joined;

  // A room the host closed is not a room he is sitting in.
  return record && !record.closed_at
    ? { id: record.id, code: record.code, status: record.status, gameType: record.game_type }
    : null;
}
