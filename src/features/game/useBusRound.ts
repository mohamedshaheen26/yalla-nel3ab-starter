import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { EMPTY_ANSWERS } from "@/constants/answers";
import { categoriesFromPayload } from "@/lib/categories";
import {
  getBusRound,
  getRoundEndMode,
  isBusRoundOver,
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
  const [error, setError] = useState("");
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
      setError("");
    } catch (err) {
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "تعذر تحميل الجولة",
      );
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

  // The channel only carries the round while the app is awake. A phone that
  // locks or loses its network drops it, and the round can end meanwhile, so
  // the round is read again the moment the app comes back instead of leaving
  // the screen on a round that is already over.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void loadRound();
    });

    return () => subscription.remove();
  }, [loadRound]);

  // The round ending is the one thing this screen cannot miss, and the channel
  // is the only thing carrying it while the app is awake: a phone that locked or
  // changed network never hears it, and a change the socket missed is not sent
  // again. So while the round is open its end is read back every few seconds, the
  // same way the vote screen reads its own state.
  const roundOpen = Boolean(round && !round.ended_at);

  useEffect(() => {
    if (!roundOpen) return;

    let cancelled = false;

    const timer = setInterval(() => {
      void isBusRoundOver(id)
        .then((over) => {
          if (!cancelled && over) void loadRound();
        })
        .catch(() => {});
    }, 4000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [id, roundOpen, loadRound]);

  useEffect(() => {
    let active = true;

    void getRoundEndMode(id).then((mode) => {
      if (active) setEndMode(mode);
    });

    return () => {
      active = false;
    };
  }, [id]);

  return { round, answers, setAnswers, answersRef, loading, error, endMode, loadRound };
}
