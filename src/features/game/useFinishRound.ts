import { useCallback, useRef, useState } from "react";

import { finishBusRound } from "@/services/busComplete";
import type { BusAnswers } from "@/types/bus";

// Saves whatever is typed and ends the round, only once. A failure comes back
// in `error` so the game screen can show it inline.
export function useFinishRound({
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
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState("");
  const finishRequested = useRef(false);

  const handleFinish = useCallback(async () => {
    if (finishRequested.current || isFinished) return;

    finishRequested.current = true;
    setFinishing(true);
    setError("");

    try {
      clearAutoSave();

      // Wait for any previous auto-save operation
      await saveQueue.current;

      // Save the latest answers before finishing
      await saveAnswers(answersRef.current);

      // Finish the round
      await finishBusRound(id);

      await loadRound();
    } catch (err) {
      finishRequested.current = false;

      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "تعذر حفظ الإجابات أو إنهاء الجولة",
      );
    } finally {
      setFinishing(false);
    }
  }, [id, isFinished, clearAutoSave, saveAnswers, answersRef, saveQueue, loadRound]);

  return { finishing, error, handleFinish };
}
