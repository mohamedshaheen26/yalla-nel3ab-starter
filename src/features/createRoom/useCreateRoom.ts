import { router } from "expo-router";
import { useState } from "react";
import Toast from "react-native-toast-message";

import { BUS_CATEGORIES, DEFAULT_BUS_CATEGORY_IDS } from "@/constants/busCategories";
import { useLanguage } from "@/providers/LanguageProvider";
import {
  createRoom,
  setRoomRoundCategories,
  setRoomRoundEndMode,
} from "@/services/rooms";
import type { BusCategoryId } from "@/types/bus";
import type { GameType, RoundEndMode } from "@/types/room";

import type { GameOption } from "./components/GameOptionRow";

export function useCreateRoom() {
  const { t } = useLanguage();

  const [selected, setSelected] = useState<GameType>("bus_complete");
  const [endMode, setEndMode] = useState<RoundEndMode>("both");
  const [categoryIds, setCategoryIds] = useState<BusCategoryId[]>(
    DEFAULT_BUS_CATEGORY_IDS,
  );
  const [loading, setLoading] = useState(false);

  const options: GameOption[] = [
    { id: "bus_complete", label: t("busComplete"), icon: "bus" },
    { id: "spy", label: t("spy"), icon: "incognito" },
  ];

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

      const result = await createRoom(selected, 8);

      try {
        await setRoomRoundEndMode(result.roomId, endMode);
        await setRoomRoundCategories(result.roomId, categoryIds);
      } catch (error) {
        // The room exists either way; without the migration it keeps "both".
        console.warn("Could not save the round end mode:", error);
      }

      router.push({
        pathname: "/room/[id]",
        params: { id: result.roomId },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : t("tryAgain");

      Toast.show({
        type: "error",
        text1: t("error"),
        text2: message,
        visibilityTime: 3000,
      });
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
    options,
    toggleCategory,
    handleCreateRoom,
  };
}
