import { useCallback, useEffect, useRef, useState } from "react";
import Toast from "react-native-toast-message";

import { EMPTY_ANSWERS } from "@/constants/answers";
import { categoriesFromPayload } from "@/lib/categories";
import {
  getBusRound,
  getRoundEndMode,
  subscribeToBusRound,
} from "@/services/busComplete";
import type { BusAnswers, BusRound } from "@/types/bus";
import type { RoundEndMode } from "@/types/room";

// Loads the round, keeps it in sync with realtime updates, and holds the
// answers being typed for it.
export function useBusRound(id: string) {
  const [round, setRound] = useState<BusRound | null>(null);
  const [answers, setAnswers] = useState<BusAnswers>(EMPTY_ANSWERS);
  const [loading, setLoading] = useState(true);
  // How this room ends a round: by the timer, by the bus button, or both.
  const [endMode, setEndMode] = useState<RoundEndMode>("both");
  const answersRef = useRef<BusAnswers>(EMPTY_ANSWERS);

  const loadRound = useCallback(async () => {
    try {
      const result = await getBusRound(id);

      // The round carries the categories it is played with, so a room that
      // picked a few only ever asks for those.
      const roundCategories = categoriesFromPayload(result.payload?.categories);

      const nextAnswers: BusAnswers = {};

      roundCategories.forEach((category) => {
        nextAnswers[category.id] = answersRef.current[category.id] ?? "";
      });

      answersRef.current = nextAnswers;
      setAnswers(nextAnswers);
      setRound(result);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "تعذر تحميل الجولة",
        text2: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadRound();

    const unsubscribe = subscribeToBusRound(id, () => {
      void loadRound();
    });

    return unsubscribe;
  }, [id, loadRound]);

  useEffect(() => {
    let active = true;

    void getRoundEndMode(id).then((mode) => {
      if (active) setEndMode(mode);
    });

    return () => {
      active = false;
    };
  }, [id]);

  return { round, answers, setAnswers, answersRef, loading, endMode, loadRound };
}
