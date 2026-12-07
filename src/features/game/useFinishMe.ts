import { useCallback, useEffect, useState } from "react";

import { finishMyRound, getMyFinish } from "@/services/busComplete";
import type { BusAnswers } from "@/types/bus";

// The player's own "خلصت": saves what is typed, asks the server to stamp the
// time, and holds that time for the screen. A second tap never moves it, and a
// player who does not tap keeps the answers he saved and simply has no time.
export function useFinishMe({
  id,
  isFinished,
  answersRef,
  saveQueue,
  saveAnswers,
  clearAutoSave,
  loadRound,
}: {
  id: string;
  isFinished: boolean;
  answersRef: React.RefObject<BusAnswers>;
  saveQueue: React.RefObject<Promise<void>>;
  saveAnswers: (value: BusAnswers) => Promise<void>;
  clearAutoSave: () => void;
  loadRound: () => Promise<void>;
}) {
  const [finishedAt, setFinishedAt] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState("");

  // A player who taps and then reloads still sees his time.
  useEffect(() => {
    let active = true;

    setFinishedAt(null);

    void getMyFinish(id).then((at) => {
      if (active) setFinishedAt(at);
    });

    return () => {
      active = false;
    };
  }, [id]);

  const handleFinishMe = useCallback(async () => {
    if (finishing || isFinished || finishedAt) return;

    setFinishing(true);
    setError("");

    try {
      clearAutoSave();

      // The sheet is saved before the time is stamped, so the answers the time
      // belongs to are the ones on the server.
      await saveQueue.current;
      await saveAnswers(answersRef.current);

      const at = await finishMyRound(id);

      setFinishedAt(at ?? new Date().toISOString());

      // The round ends by itself when every player has tapped, and this picks
      // that up so the screen moves on without waiting for anyone.
      await loadRound();
    } catch (err) {
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "تعذر تسجيل وقتك",
      );
    } finally {
      setFinishing(false);
    }
  }, [
    id,
    isFinished,
    finishedAt,
    finishing,
    clearAutoSave,
    saveQueue,
    saveAnswers,
    answersRef,
    loadRound,
  ]);

  return { finishedAt, finishing, error, handleFinishMe };
}
