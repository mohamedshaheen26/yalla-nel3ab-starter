import { supabase } from "@/lib/supabase";

export type GameType =
  | "bus_complete"
  | "spy"
  | "draw_guess"
  | "trivia"
  | "mafia";

export type RoomPlayer = {
  id: string;
  room_id: string;
  user_id: string;
  display_name: string;
  is_host: boolean;
  is_ready: boolean;
  joined_at: string;
};

export type Room = {
  id: string;
  code: string;
  host_id: string;
  game_type: GameType;
  status: "waiting" | "playing" | "finished" | "cancelled";
  max_players: number;
  is_private: boolean;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
};

export type CreateRoomResult = {
  roomId: string;
  roomCode: string;
};

// Create a new room
export async function createRoom(
  gameType: GameType,
  maxPlayers = 8,
): Promise<CreateRoomResult> {
  const { data, error } = await supabase.rpc("create_room", {
    p_game_type: gameType,
    p_max_players: maxPlayers,
  });

  if (error) throw error;

  const result = Array.isArray(data) ? data[0] : data;

  if (!result?.room_id || !result?.room_code) {
    throw new Error("Invalid response from create_room");
  }

  return {
    roomId: result.room_id,
    roomCode: result.room_code,
  };
}

// Join an existing room using its code
export async function joinRoom(code: string): Promise<string> {
  const normalizedCode = code.trim().toUpperCase();

  if (!/^[A-Z0-9]{6}$/.test(normalizedCode)) {
    throw new Error("Invalid room code");
  }

  const { data, error } = await supabase.rpc("join_room", {
    p_code: normalizedCode,
  });

  if (error) throw error;

  if (!data) {
    throw new Error("Room was not returned");
  }

  return data;
}

// Get room details
export async function getRoom(roomId: string): Promise<{
  room: Room;
  players: RoomPlayer[];
}> {
  const [roomResult, playersResult] = await Promise.all([
    supabase.from("rooms").select("*").eq("id", roomId).single(),

    supabase
      .from("room_players")
      .select("*")
      .eq("room_id", roomId)
      .order("joined_at", { ascending: true }),
  ]);

  if (roomResult.error) throw roomResult.error;
  if (playersResult.error) throw playersResult.error;

  return {
    room: roomResult.data as Room,
    players: playersResult.data as RoomPlayer[],
  };
}

// Set current player's ready state
export async function setRoomReady(
  roomId: string,
  isReady: boolean,
): Promise<void> {
  const { error } = await supabase.rpc("set_room_ready", {
    p_room_id: roomId,
    p_is_ready: isReady,
  });

  if (error) throw error;
}

// Start game (host only)
export async function startRoom(roomId: string): Promise<string> {
  const { data, error } = await supabase.rpc("start_room", {
    p_room_id: roomId,
  });

  if (error) throw error;

  if (!data) {
    throw new Error("Game session was not created");
  }

  return data;
}

// Listen for room and player changes
export function subscribeToRoom(roomId: string, onChange: () => void) {
  const channel = supabase
    .channel(`room-${roomId}`)

    // Room changes
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "rooms",
        filter: `id=eq.${roomId}`,
      },
      () => onChange(),
    )

    // Player INSERT and UPDATE
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "room_players",
        filter: `room_id=eq.${roomId}`,
      },
      () => onChange(),
    )
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "room_players",
        filter: `room_id=eq.${roomId}`,
      },
      () => onChange(),
    )

    // Player DELETE - no filter supported
    .on(
      "postgres_changes",
      {
        event: "DELETE",
        schema: "public",
        table: "room_players",
      },
      (payload) => {
        onChange();
      },
    )

    // Game sessions
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "game_sessions",
        filter: `room_id=eq.${roomId}`,
      },
      () => onChange(),
    )

    // game_rounds does not contain room_id
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "game_rounds",
      },
      () => onChange(),
    )

    .subscribe((status, error) => {
      console.log("Room Realtime:", status);

      if (error) {
        console.error("Realtime error:", error);
      }
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function kickRoomPlayer(
  roomId: string,
  targetUserId: string,
): Promise<void> {
  const { error } = await supabase.rpc("kick_room_player", {
    p_room_id: roomId,
    p_target_user_id: targetUserId,
  });

  if (error) throw error;
}

export async function isRoomMember(
  roomId: string,
  userId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("room_players")
    .select("id")
    .eq("room_id", roomId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;

  return !!data;
}
