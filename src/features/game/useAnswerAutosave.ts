import { useCallback, useEffect, useRef, useState } from "react";

import { isBusRoundOver, submitBusAnswers } from "@/services/busComplete";
import type { BusAnswers, SaveStatus } from "@/types/bus";

// Saves answers a moment after the player stops typing, one save at a time so
// an older save can never land on top of a newer one.
//
// A round can end on another player's phone at any moment, and from then on the
// database refuses any answer for it. That refused save is the round being
// over, not an answer that failed: the screen is told so it can open the
// results instead of showing "not saved", which left a player stuck on a round
// he could no longer write to.
export function useAnswerAutosave(
  id: string,
  answersRef: React.RefObject<BusAnswers>,
  setAnswers: (answers: BusAnswers) => void,
  onRoundOver?: () => void,
) {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAutoSave = useCallback(() => {
    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current);
      autoSaveTimer.current = null;
    }
  }, []);

  const saveAnswers = useCallback(
    (value: BusAnswers) => {
      const task = saveQueue.current
        .then(() => {
          setSaveStatus("saving");

          return submitBusAnswers(id, value);
        })
        .then(() => {
          setSaveStatus("saved");
        })
        .catch(async (error) => {
          // Ask the round, not the error text, so any refusal after the round
          // ended is read the same way. When the round is still open this is a
          // real failure and it is passed on.
          const over = await isBusRoundOver(id).catch(() => false);

          if (over) {
            setSaveStatus("idle");
            onRoundOver?.();

            return;
          }

          setSaveStatus("error");

          throw error;
        });

      saveQueue.current = task.catch(() => {});

      return task;
    },
    [id, onRoundOver],
  );

  const handleChange = (category: string, value: string) => {
    const updatedAnswers = {
      ...answersRef.current,
      [category]: value,
    };

    answersRef.current = updatedAnswers;
    setAnswers(updatedAnswers);

    clearAutoSave();

    autoSaveTimer.current = setTimeout(() => {
      void saveAnswers(answersRef.current).catch((error) => {
        console.error("Auto save failed:", error);
      });
    }, 700);
  };

  useEffect(() => {
    return () => {
      clearAutoSave();
    };
  }, [clearAutoSave]);

  return { saveStatus, saveQueue, saveAnswers, handleChange, clearAutoSave };
}
