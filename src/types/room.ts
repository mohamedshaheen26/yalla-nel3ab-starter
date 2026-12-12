import type { RoomCategory } from "./bus";
import type { BusLanguage } from "@/constants/letters";

export type GameType =
  | "bus_complete"
  | "spy"
  | "draw_guess"
  | "trivia"
  | "mafia";

export type RoomStatus = "waiting" | "playing" | "finished" | "cancelled";

// How a Bus Complete round ends: by the countdown, by the bus button, or both.
export type RoundEndMode = "timer" | "bus" | "both";

// Ids of the Bus Complete categories, as stored on a room.
export type RoomCategoryId = string;

export type RoomPlayer = {
  id: string;
  room_id: string;
  user_id: string;
  display_name: string;
  is_host: boolean;
  is_ready: boolean;
  joined_at: string;
  // The avatar the player picked, read from their profile when the room loads.
  avatar_key?: string | null;
};

export type Room = {
  id: string;
  code: string;
  host_id: string;
  game_type: GameType;
  status: RoomStatus;
  max_players: number;
  is_private: boolean;
  // Missing until the room_round_end_mode.sql migration is run.
  round_end_mode?: RoundEndMode | null;
  // The language the room plays in: its letters and its categories. The host
  // picks it, and it has nothing to do with the language an app is set to.
  // Missing until the room_language.sql migration is run, which defaults every
  // room that already exists to Arabic.
  language?: BusLanguage | null;
  // Missing until the room_round_categories.sql migration is run.
  round_categories?: RoomCategoryId[] | null;
  // Missing until the room_custom_categories.sql migration is run.
  custom_categories?: RoomCategory[] | null;
  // Missing until the room_round_duration.sql migration is run.
  round_duration_seconds?: number | null;
  // Missing until the room_rounds_per_match.sql migration is run. 0 = no limit.
  rounds_per_match?: number | null;
  // ارسم وخمن: the points that end a match, and how long one drawing lasts.
  // Missing until draw_guess.sql is run.
  draw_win_target?: number | null;
  draw_round_seconds?: number | null;
  // Separate from the Bus Complete categories.
  draw_categories?: string[] | null;
  // Missing until the close_room.sql migration is run. Set when the host closes
  // the room, which sends every player home.
  closed_at?: string | null;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
};

export type CreateRoomResult = {
  roomId: string;
  roomCode: string;
};

export type RoomWithPlayers = {
  room: Room;
  players: RoomPlayer[];
};
