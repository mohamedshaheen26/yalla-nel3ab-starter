import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import Toast from "react-native-toast-message";

import { supabase } from "@/lib/supabase";
import {
  getBusRoundCategories,
  getBusRoundContext,
  getBusRoundResults,
} from "@/services/busComplete";
import type { BusCategory, BusPlayerResult, BusRoundContext } from "@/types/bus";

// Loads the round's results and keeps them fresh while players' answers land.
export function useRoundResults() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [results, setResults] = useState<BusPlayerResult[]>([]);
  const [roundContext, setRoundContext] = useState<BusRoundContext | null>(
    null,
  );
  const [categories, setCategories] = useState<BusCategory[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadResults = useCallback(async () => {
    try {
      const [resultsData, contextData, categoriesData] = await Promise.all([
        getBusRoundResults(id),
        getBusRoundContext(id),
        getBusRoundCategories(id),
      ]);

      setResults(resultsData);
      setRoundContext(contextData);
      setCategories(categoriesData);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "حدث خطأ أثناء تحميل النتائج",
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

  // العودة للغرفة - لجميع اللاعبين
  const handleBackToRoom = () => {
    if (!roundContext) {
      Toast.show({ type: "error", text1: "خطأ", text2: "تعذر تحديد الغرفة" });
      return;
    }

    router.replace({
      pathname: "/room/[id]",
      params: { id: roundContext.roomId },
    });
  };

  return {
    results,
    roundContext,
    categories,
    loading,
    error,
    loadResults,
    handleBackToRoom,
  };
}
