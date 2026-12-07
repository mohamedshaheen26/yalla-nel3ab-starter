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
    categories: BusCategory[];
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
  answers: Record<string, string>;
  score: number;
  categoryScores: Record<string, number>;
};

export type BusRoundContext = {
  sessionId: string;
  roomId: string;
  hostId: string;
  currentUserId: string;
};

export type SaveStatus = "idle" | "saving" | "saved" | "error";
