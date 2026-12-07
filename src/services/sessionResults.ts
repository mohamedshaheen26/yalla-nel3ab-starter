import { avatarKeysFor } from "@/lib/playerAvatars";
import { supabase } from "@/lib/supabase";

export type FinalRound = {
  id: string;
  number: number;
  letter: string;
  ended: boolean;
};

export type FinalPlayer = {
  userId: string;
  name: string;
  // Points per round id, so the table can show every round and the total.
  perRound: Record<string, number>;
  total: number;
  // How many answers counted over the whole match, for the podium's sub-line.
  correct: number;
  // The avatar the player picked, read from their profile with the results.
  avatarKey?: string | null;
};

export type FinalResults = {
  roomId: string;
  hostId: string;
  // Rounds the match was set to play; 0 means the room had no limit.
  roundsPerMatch: number;
  rounds: FinalRound[];
  players: FinalPlayer[];
};

type AnswerRow = {
  round_id: string;
  user_id: string;
  score: number | null;
  category_scores: Record<string, number> | null;
};

// Every round of a session with each player's points in it. Reads only; the
// totals are summed here so the table can show the rounds side by side.
export async function getSessionResults(sessionId: string): Promise<FinalResults> {
  const { data: rounds, error: roundsError } = await supabase
    .from("game_rounds")
    .select("id, round_number, payload, ended_at")
    .eq("session_id", sessionId)
    .order("round_number", { ascending: true });

  if (roundsError) throw roundsError;

  const { data: session, error: sessionError } = await supabase
    .from("game_sessions")
    .select("room_id")
    .eq("id", sessionId)
    .single();

  if (sessionError) throw sessionError;

  const roomId = session.room_id as string;

  const { data: room, error: roomError } = await supabase
    .from("rooms")
    .select("host_id, rounds_per_match")
    .eq("id", roomId)
    .single();

  if (roomError) throw roomError;

  const hostId = room.host_id as string;

  const roundsPerMatch = Number(
    (room as { rounds_per_match?: number | null }).rounds_per_match ?? 0,
  );

  const { data: players, error: playersError } = await supabase
    .from("room_players")
    .select("user_id, display_name")
    .eq("room_id", roomId);

  if (playersError) throw playersError;

  const roundList: FinalRound[] = (rounds ?? []).map((round) => ({
    id: round.id as string,
    number: round.round_number as number,
    letter: String((round.payload as { letter?: string } | null)?.letter ?? ""),
    ended: Boolean(round.ended_at),
  }));

  const roundIds = roundList.map((round) => round.id);

  const { data: answers, error: answersError } = roundIds.length
    ? await supabase
        .from("player_answers")
        .select("round_id, user_id, score, category_scores")
        .in("round_id", roundIds)
    : { data: [], error: null };

  if (answersError) throw answersError;

  const playerList: FinalPlayer[] = (players ?? []).map((player) => ({
    userId: player.user_id as string,
    name: (player.display_name as string) || "لاعب",
    perRound: {},
    total: 0,
    correct: 0,
  }));

  const byId = new Map(playerList.map((player) => [player.userId, player]));

  ((answers ?? []) as AnswerRow[]).forEach((row) => {
    const player = byId.get(row.user_id);

    if (!player) return;

    player.perRound[row.round_id] = row.score ?? 0;
    player.total += row.score ?? 0;
    player.correct += Object.values(row.category_scores ?? {}).filter(
      (points) => points > 0,
    ).length;
  });

  const avatars = await avatarKeysFor(playerList.map((player) => player.userId));

  playerList.forEach((player) => {
    player.avatarKey = avatars.get(player.userId) ?? null;
  });

  return {
    roomId,
    hostId,
    roundsPerMatch,
    rounds: roundList,
    players: playerList.sort((a, b) => b.total - a.total),
  };
}
