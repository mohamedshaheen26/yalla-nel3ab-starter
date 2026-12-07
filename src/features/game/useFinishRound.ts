import { useCallback, useRef, useState } from "react";
import Toast from "react-native-toast-message";

import { finishBusRound } from "@/services/busComplete";
import type { BusAnswers } from "@/types/bus";

// Saves whatever is typed and ends the round, only once.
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
  const finishRequested = useRef(false);

  const handleFinish = useCallback(async () => {
    if (finishRequested.current || isFinished) return;

    finishRequested.current = true;
    setFinishing(true);

    try {
      clearAutoSave();

      // Wait for any previous auto-save operation
      await saveQueue.current;

      // Save the latest answers before finishing
      await saveAnswers(answersRef.current);

      // Finish the round
      await finishBusRound(id);

      await loadRound();
    } catch (error) {
      finishRequested.current = false;

      Toast.show({
        type: "error",
        text1: "تعذر إنهاء الجولة",
        text2:
          error instanceof Error
            ? error.message
            : "تعذر حفظ الإجابات أو إنهاء الجولة",
        visibilityTime: 4000,
      });
    } finally {
      setFinishing(false);
    }
  }, [id, isFinished, clearAutoSave, saveAnswers, answersRef, saveQueue, loadRound]);

  return { finishing, handleFinish };
}
