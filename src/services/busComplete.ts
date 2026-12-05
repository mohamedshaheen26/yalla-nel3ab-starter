import { supabase } from "@/lib/supabase";

export const BUS_CATEGORIES = [
  { id: "boy", label: "اسم ولد" },
  { id: "girl", label: "اسم بنت" },
  { id: "animal", label: "حيوان" },
  { id: "plant", label: "نبات" },
  { id: "object", label: "جماد" },
  { id: "country", label: "بلاد" },
  { id: "food", label: "أكلة" },
  { id: "job", label: "مهنة" },
] as const;

export type BusCategoryId = (typeof BUS_CATEGORIES)[number]["id"];

export type BusAnswers = Record<BusCategoryId, string>;

export type BusRound = {
  id: string;
  session_id: string;
  round_number: number;
  payload: {
    letter: string;
    categories: (typeof BUS_CATEGORIES)[number][];
    duration_seconds: number;
    state: "active" | "finished";
  };
  started_at: string;
  ended_at: string | null;
};

export function getRandomLetter(): string {
  const letters = [
    "أ",
    "ب",
    "ت",
    "ج",
    "ح",
    "خ",
    "د",
    "ر",
    "ز",
    "س",
    "ش",
    "ص",
    "ط",
    "ع",
    "ف",
    "ق",
    "ك",
    "ل",
    "م",
    "ن",
    "ه",
    "و",
    "ي",
  ];

  return letters[Math.floor(Math.random() * letters.length)];
}

export async function startBusRound(
  sessionId: string,
  letter = getRandomLetter(),
): Promise<string> {
  const { data, error } = await supabase.rpc("start_bus_round", {
    p_session_id: sessionId,
    p_letter: letter,
    p_categories: BUS_CATEGORIES.map((category) => ({
      id: category.id,
      label: category.label,
    })),
  });

  if (error) throw error;

  if (!data) {
    throw new Error("Round was not created");
  }

  return data;
}

export async function getBusRound(roundId: string): Promise<BusRound> {
  const { data, error } = await supabase
    .from("game_rounds")
    .select("*")
    .eq("id", roundId)
    .single();

  if (error) throw error;

  return data as BusRound;
}

export async function submitBusAnswers(
  roundId: string,
  answers: BusAnswers,
): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!userData.user) {
    throw new Error("Authentication required");
  }

  const { error } = await supabase.from("player_answers").upsert(
    {
      round_id: roundId,
      user_id: userData.user.id,
      answer_payload: answers,
      submitted_at: new Date().toISOString(),
    },
    {
      onConflict: "round_id,user_id",
    },
  );

  if (error) throw error;
}

export async function finishBusRound(roundId: string): Promise<void> {
  const { error } = await supabase.rpc("finish_bus_round", {
    p_round_id: roundId,
  });

  if (error) throw error;
}

export function subscribeToBusRound(roundId: string, onChange: () => void) {
  const channel = supabase
    .channel(`bus-round-${roundId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "game_rounds",
        filter: `id=eq.${roundId}`,
      },
      onChange,
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function getActiveBusRound(roomId: string) {
  const { data: session, error: sessionError } = await supabase
    .from("game_sessions")
    .select("id")
    .eq("room_id", roomId)
    .eq("status", "active")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (sessionError) throw sessionError;
  if (!session) return null;

  const { data: round, error: roundError } = await supabase
    .from("game_rounds")
    .select("id")
    .eq("session_id", session.id)
    .order("round_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (roundError) throw roundError;

  return round?.id ?? null;
}
