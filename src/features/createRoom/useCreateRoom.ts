import { router } from "expo-router";
import { useState } from "react";

import { BUS_CATEGORIES, DEFAULT_BUS_CATEGORY_IDS } from "@/constants/busCategories";
import { useLanguage } from "@/providers/LanguageProvider";
import {
  createRoom,
  setRoomRoundCategories,
  setRoomRoundEndMode,
} from "@/services/rooms";
import type { BusCategoryId } from "@/types/bus";
import type { GameType, RoundEndMode } from "@/types/room";

export function useCreateRoom() {
  const { t } = useLanguage();

  const [selected, setSelected] = useState<GameType>("bus_complete");
  const [endMode, setEndMode] = useState<RoundEndMode>("both");
  const [categoryIds, setCategoryIds] = useState<BusCategoryId[]>(
    DEFAULT_BUS_CATEGORY_IDS,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // At least one category has to stay picked.
  const toggleCategory = (categoryId: BusCategoryId) => {
    setCategoryIds((current) => {
      if (current.includes(categoryId)) {
        return current.length > 1
          ? current.filter((id) => id !== categoryId)
          : current;
      }

      return BUS_CATEGORIES.filter(
        (category) =>
          category.id === categoryId || current.includes(category.id),
      ).map((category) => category.id);
    });
  };

  const handleCreateRoom = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setError("");

      const result = await createRoom(selected, 8);

      try {
        await setRoomRoundEndMode(result.roomId, endMode);
        await setRoomRoundCategories(result.roomId, categoryIds);
      } catch (settingsError) {
        // The room exists either way; without the migration it keeps "both".
        console.warn("Could not save the room settings:", settingsError);
      }

      router.push({
        pathname: "/room/[id]",
        params: { id: result.roomId },
      });
    } catch (err) {
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "") || t("tryAgain")
          : t("tryAgain"),
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    selected,
    setSelected,
    endMode,
    setEndMode,
    categoryIds,
    loading,
    error,
    toggleCategory,
    handleCreateRoom,
  };
}
