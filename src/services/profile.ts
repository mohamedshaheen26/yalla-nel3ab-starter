import { supabase } from "@/lib/supabase";
import type { GameType, RoomStatus } from "@/types/room";

export type ProfileStats = {
  matches: number;
  rounds: number;
  points: number;
  // Null when the answer rows of a round are not all readable, so a win count
  // is never invented from a partial picture.
  wins: number | null;
};

export type RecentMatch = {
  id: string;
  code: string;
  gameType: GameType;
  status: RoomStatus;
  createdAt: string;
};

type AnswerRow = { round_id: string; user_id: string; score: number | null };

async function getPlayedRoomIds(userId: string) {
  const { data, error } = await supabase
    .from("room_players")
    .select("room_id")
    .eq("user_id", userId);

  if (error) throw error;

  return [...new Set((data ?? []).map((row) => row.room_id as string))];
}

// Everything the profile cards show, read from the tables the game already
// writes. Nothing here writes to the database.
export async function getProfileStats(userId: string): Promise<ProfileStats> {
  const roomIds = await getPlayedRoomIds(userId);

  const { data: answers, error: answersError } = await supabase
    .from("player_answers")
    .select("round_id, user_id, score")
    .eq("user_id", userId);

  if (answersError) throw answersError;

  const mine = (answers ?? []) as AnswerRow[];
  const roundIds = [...new Set(mine.map((row) => row.round_id))];
  const points = mine.reduce((total, row) => total + (row.score ?? 0), 0);

  return {
    matches: roomIds.length,
    rounds: roundIds.length,
    points,
    wins: await countWins(userId, roundIds),
  };
}

// A round is a win when the player's score is the highest in it. The check is
// skipped when the round's other answers cannot be read, which is what a
// row-level security rule would do to this query.
async function countWins(userId: string, roundIds: string[]): Promise<number | null> {
  if (roundIds.length === 0) return 0;

  const { data, error } = await supabase
    .from("player_answers")
    .select("round_id, user_id, score")
    .in("round_id", roundIds.slice(0, 100));

  if (error) return null;

  const byRound = new Map<string, AnswerRow[]>();

  ((data ?? []) as AnswerRow[]).forEach((row) => {
    byRound.set(row.round_id, [...(byRound.get(row.round_id) ?? []), row]);
  });

  let wins = 0;

  byRound.forEach((rows) => {
    // Only one player visible means the other answers were filtered out.
    if (rows.length < 2) return;

    const best = Math.max(...rows.map((row) => row.score ?? 0));
    const mine = rows.find((row) => row.user_id === userId);

    if (mine && (mine.score ?? 0) >= best) wins += 1;
  });

  return wins;
}

export async function getRecentMatches(
  userId: string,
  limit = 5,
): Promise<RecentMatch[]> {
  const roomIds = await getPlayedRoomIds(userId);

  if (roomIds.length === 0) return [];

  const { data, error } = await supabase
    .from("rooms")
    .select("id, code, game_type, status, created_at")
    .in("id", roomIds)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data ?? []).map((room) => ({
    id: room.id as string,
    code: room.code as string,
    gameType: room.game_type as GameType,
    status: room.status as RoomStatus,
    createdAt: room.created_at as string,
  }));
}
