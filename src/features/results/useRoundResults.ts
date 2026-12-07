import { useCallback, useEffect, useState } from "react";

import { router, useLocalSearchParams } from "expo-router";

import { supabase } from "@/lib/supabase";
import {
  getBusRound,
  getBusRoundCategories,
  getBusRoundContext,
  getBusRoundResults,
} from "@/services/busComplete";
import { startNextBusRound } from "@/services/busComplete";
import { getRoundsPerMatch, getSessionRoundNumber } from "@/services/rooms";
import type { BusPlayerResult, BusRound, BusRoundContext, RoomCategory } from "@/types/bus";

// Loads the round's results and keeps them fresh while players' answers land.
export function useRoundResults() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [results, setResults] = useState<BusPlayerResult[]>([]);
  const [roundContext, setRoundContext] = useState<BusRoundContext | null>(null);
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [round, setRound] = useState<BusRound | null>(null);
  const [loading, setLoading] = useState(true);
  // True when the room's rounds-per-match has been reached, so the match ends
  // here instead of offering another round.
  const [isLastRound, setIsLastRound] = useState(false);
  const [error, setError] = useState("");

  const loadResults = useCallback(async () => {
    try {
      const [resultsData, contextData, categoriesData, roundData] = await Promise.all([
        getBusRoundResults(id),
        getBusRoundContext(id),
        getBusRoundCategories(id),
        getBusRound(id),
      ]);

      setResults(resultsData);
      setRoundContext(contextData);

      try {
        const [cap, played] = await Promise.all([
          getRoundsPerMatch(contextData.roomId),
          getSessionRoundNumber(contextData.sessionId),
        ]);

        setIsLastRound(cap > 0 && played >= cap);
      } catch {
        // Without the cap the match simply keeps going, as it did before.
        setIsLastRound(false);
      }
      setCategories(categoriesData);
      setRound(roundData);
      setError("");
    } catch (err) {
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "حدث خطأ أثناء تحميل النتائج",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadResults();

    const channel = supabase
      .channel(`results-${id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "player_answers",
          filter: `round_id=eq.${id}`,
        },
        () => {
          void loadResults();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [id, loadResults]);

  const handleBackToRoom = useCallback(() => {
    if (!roundContext) return;

    router.replace({
      pathname: "/room/[id]",
      params: { id: roundContext.roomId },
    });
  }, [roundContext]);

  const [starting, setStarting] = useState(false);

  const handleStartNextRound = useCallback(async () => {
    if (!roundContext || starting) return;

    setStarting(true);

    try {
      const roundId = await startNextBusRound(roundContext.roomId);

      router.replace({ pathname: "/game/[id]", params: { id: roundId } });
    } catch (err) {
      console.warn("Could not start the next round:", err);
      setStarting(false);
    }
  }, [roundContext, starting]);

  const handleFinalResults = useCallback(() => {
    if (!roundContext) return;

    router.push({
      pathname: "/final-results/[id]",
      params: { id: roundContext.sessionId },
    });
  }, [roundContext]);

  return {
    results,
    round,
    roundContext,
    categories,
    loading,
    error,
    loadResults,
    handleBackToRoom,
    handleFinalResults,
    handleStartNextRound,
    starting,
    isHost: Boolean(roundContext && roundContext.hostId === roundContext.currentUserId),
    isLastRound,
  };
}
