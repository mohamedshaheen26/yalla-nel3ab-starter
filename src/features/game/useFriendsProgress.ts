import { useCallback, useEffect, useState } from "react";

import { getBusRoundContext } from "@/services/busComplete";
import { supabase } from "@/lib/supabase";

export type FriendProgress = {
  userId: string;
  name: string;
  filled: number;
};

type AnswerRow = { user_id: string; answer_payload: Record<string, string> | null };

// How many boxes each player in the round has filled, from the answers they
// are auto-saving. Read only: the game screen uses it for the live panel.
export function useFriendsProgress(roundId: string, currentUserId?: string) {
  const [friends, setFriends] = useState<FriendProgress[]>([]);
  // The room this round belongs to, which the exit button goes back to.
  const [roomId, setRoomId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const context = await getBusRoundContext(roundId);

      setRoomId(context.roomId);

      const [answersResult, playersResult] = await Promise.all([
        supabase
          .from("player_answers")
          .select("user_id, answer_payload")
          .eq("round_id", roundId),
        supabase
          .from("room_players")
          .select("user_id, display_name")
          .eq("room_id", context.roomId),
      ]);

      if (answersResult.error) throw answersResult.error;
      if (playersResult.error) throw playersResult.error;

      const counts = new Map<string, number>();

      ((answersResult.data ?? []) as AnswerRow[]).forEach((row) => {
        const filled = Object.values(row.answer_payload ?? {}).filter(
          (value) => typeof value === "string" && value.trim().length > 0,
        ).length;

        counts.set(row.user_id, filled);
      });

      setFriends(
        (playersResult.data ?? [])
          .filter((player) => player.user_id !== currentUserId)
          .map((player) => ({
            userId: player.user_id as string,
            name: (player.display_name as string) || "لاعب",
            filled: counts.get(player.user_id as string) ?? 0,
          })),
      );
    } catch {
      // The panel is a nice-to-have; the game itself keeps working without it.
    }
  }, [roundId, currentUserId]);

  useEffect(() => {
    void load();

    const channel = supabase
      .channel(`progress-${roundId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "player_answers",
          filter: `round_id=eq.${roundId}`,
        },
        () => {
          void load();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [roundId, load]);

  return { friends, roomId };
}
