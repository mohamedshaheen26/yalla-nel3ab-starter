import type { GameType } from "@/types/room";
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
  // How long his rounds took him over the match, summed from the times he
  // tapped "خلصت". A round he never finished counts to its end. This only ever
  // breaks a tie; the total is what ranks.
  elapsedMs: number;
};

export type FinalResults = {
  gameType: GameType;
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
    .select("id, round_number, payload, ended_at, started_at")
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
    .select("host_id, rounds_per_match, game_type")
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

  // The finish times live in a column that only exists after
  // round_finish_time.sql, so they are read on their own and a database without
  // it simply ranks on points, as it did before.
  const finishedAt = new Map<string, number>();

  if (roundIds.length) {
    const { data: finishes, error: finishesError } = await supabase
      .from("player_answers")
      .select("round_id, user_id, finished_at")
      .in("round_id", roundIds);

    if (!finishesError) {
      (finishes ?? []).forEach((row) => {
        const at = (row as { finished_at?: string | null }).finished_at;

        if (at) {
          finishedAt.set(
            `${row.round_id as string}:${row.user_id as string}`,
            new Date(at).getTime(),
          );
        }
      });
    }
  }

  // How long each round ran, so a round a player never finished can still be
  // counted against him at its full length.
  const roundStart = new Map<string, number>();
  const roundEnd = new Map<string, number>();

  (rounds ?? []).forEach((round) => {
    const id = round.id as string;
    const started = new Date(round.started_at as string).getTime();
    const ended = round.ended_at
      ? new Date(round.ended_at as string).getTime()
      : Date.now();

    roundStart.set(id, started);
    roundEnd.set(id, Math.max(started, ended));
  });

  // A drawing match's ledger still counts points earned by a player who left.
  const roster = new Map((players ?? []).map((player) => [String(player.user_id), String(player.display_name ?? "")]));
  if (room.game_type === "draw_guess") {
    const departed = [...new Set(((answers ?? []) as AnswerRow[]).map(({ user_id }) => user_id))]
      .filter((id) => !roster.has(id));
    if (departed.length) {
      for (const id of departed) roster.set(id, "");
      const { data: profiles } = await supabase.from("profiles").select("id, display_name").in("id", departed);
      for (const profile of profiles ?? []) roster.set(profile.id, profile.display_name ?? "");
    }
  }

  const playerList: FinalPlayer[] = [...roster].map(([userId, name]) => ({
    userId,
    name: name || "لاعب",
    perRound: {},
    total: 0,
    correct: 0,
    elapsedMs: roundIds.reduce(
      (total, roundId) =>
        total +
        Math.max(
          0,
          (finishedAt.get(`${roundId}:${userId}`) ??
            roundEnd.get(roundId) ??
            0) - (roundStart.get(roundId) ?? 0),
        ),
      0,
    ),
  }));

  const byId = new Map(playerList.map((player) => [player.userId, player]));

  ((answers ?? []) as AnswerRow[]).forEach((row) => {
    const player = byId.get(row.user_id);

    if (!player) return;

    player.perRound[row.round_id] = row.score ?? 0;
    player.total += row.score ?? 0;
    const categories = Object.values(row.category_scores ?? {});

    // A bus round counts the categories a player got right. A drawing round has
    // no categories to count, so a round he scored in is what counts instead.
    player.correct += categories.length > 0
      ? categories.filter((points) => points > 0).length
      : (row.score ?? 0) > 0
        ? 1
        : 0;
  });

  const avatars = await avatarKeysFor(playerList.map((player) => player.userId));

  playerList.forEach((player) => {
    player.avatarKey = avatars.get(player.userId) ?? null;
  });

  return {
    gameType: room.game_type,
    roomId,
    hostId,
    roundsPerMatch,
    rounds: roundList,
    // Points first, then the match's finish times, so a tie on the total is
    // settled by who finished his rounds sooner.
    players: playerList.sort((a, b) => b.total - a.total || a.elapsedMs - b.elapsedMs),
  };
}
