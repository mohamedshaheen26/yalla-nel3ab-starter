import { useCallback, useEffect, useRef, useState } from "react";

import { submitBusAnswers } from "@/services/busComplete";
import type { BusAnswers, SaveStatus } from "@/types/bus";

// Saves answers a moment after the player stops typing, one save at a time so
// an older save can never land on top of a newer one.
export function useAnswerAutosave(
  id: string,
  answersRef: React.RefObject<BusAnswers>,
  setAnswers: (answers: BusAnswers) => void,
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
        .catch((error) => {
          setSaveStatus("error");

          throw error;
        });

      saveQueue.current = task.catch(() => {});

      return task;
    },
    [id],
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
