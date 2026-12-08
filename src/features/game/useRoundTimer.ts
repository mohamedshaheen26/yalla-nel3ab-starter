import { useEffect, useState } from "react";

import type { BusRound } from "@/types/bus";
import type { RoundEndMode } from "@/types/room";

// Counts the round down, and ends it when the timer runs out unless the room
// ends rounds with the bus button only.
export function useRoundTimer({
  round,
  isFinished,
  endMode,
  onExpire,
}: {
  round: BusRound | null;
  isFinished: boolean;
  endMode: RoundEndMode;
  onExpire: () => void;
}) {
  const [remaining, setRemaining] = useState(60);

  useEffect(() => {
    if (!round || isFinished) return;

    const duration = round.payload?.duration_seconds || 60;
    const startedAt = new Date(round.started_at).getTime();

    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const nextRemaining = Math.max(0, duration - elapsed);

      setRemaining(nextRemaining);

      // In "bus" mode the countdown never ends the round by itself.
      if (nextRemaining <= 0 && endMode !== "bus") {
        onExpire();
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [round, isFinished, onExpire, endMode]);

  return remaining;
}
