export type BusCategoryId =
  | "boy"
  | "girl"
  | "animal"
  | "plant"
  | "object"
  | "country"
  | "food"
  | "job";

export type BusCategory = {
  readonly id: BusCategoryId;
  readonly label: string;
  // The label the category reads as in a round played in English.
  readonly labelEn?: string;
};

// A category a round is played with. The eight built-in ones have their own id
// type; a category the host typed himself carries a slug of its own, so the two
// share this shape.
export type RoomCategory = {
  readonly id: string;
  readonly label: string;
};

// Answers are keyed by category id; a round only carries the categories the
// room picked.
export type BusAnswers = Record<string, string>;

export type BusRound = {
  id: string;
  session_id: string;
  round_number: number;
  payload: {
    letter: string;
    categories: RoomCategory[];
    duration_seconds: number;
    state: "active" | "finished";
  };
  started_at: string;
  ended_at: string | null;
  round_position?: number;
};

export type BusPlayerResult = {
  userId: string;
  displayName: string;
  // The avatar the player picked, read from their profile with the results.
  avatarKey?: string | null;
  answers: Record<string, string>;
  score: number;
  categoryScores: Record<string, number>;
  // When this player tapped "خلصت", stamped by the server, and how long that was
  // after the round started. A player who never tapped has no time and is behind
  // one who has, which is what breaks a tie.
  finishedAt?: string | null;
  elapsedMs?: number | null;
};

export type BusRoundContext = {
  sessionId: string;
  roomId: string;
  hostId: string;
  currentUserId: string;
};

export type SaveStatus = "idle" | "saving" | "saved" | "error";

// A word the dictionary does not know, waiting on the players' vote: what was
// typed, in which category, by whom, and how the room has voted so far.
export type DoubtfulAnswer = {
  answerId: string;
  userId: string;
  category: string;
  answer: string;
  displayName: string;
  yesVotes: number;
  noVotes: number;
  myVote: boolean | null;
  isMine: boolean;
};

// Where the vote on a round stands. `closed` is what the results wait for;
// `doubtful` counts the words still on the list.
export type RoundVoteStatus = {
  closed: boolean;
  doubtful: number;
  pendingPlayers: number;
  myPending: number;
  canClose: boolean;
};
