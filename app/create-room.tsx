import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useLanguage } from "@/providers/LanguageProvider";
import {
  BUS_CATEGORIES,
  DEFAULT_BUS_CATEGORY_IDS,
  type BusCategoryId,
} from "@/lib/busCategories";
import {
  createRoom,
  ROUND_END_MODE_SHORT_LABELS,
  setRoomRoundCategories,
  setRoomRoundEndMode,
  type GameType,
  type RoundEndMode,
} from "@/services/rooms";
import { colors } from "@/theme";
import { router } from "expo-router";
import { type ComponentProps, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

export default function CreateRoomScreen() {
  const { t } = useLanguage();

  const [selected, setSelected] = useState<GameType>("bus_complete");
  const [endMode, setEndMode] = useState<RoundEndMode>("both");
  const [categoryIds, setCategoryIds] = useState<BusCategoryId[]>(
    DEFAULT_BUS_CATEGORY_IDS,
  );
  const [loading, setLoading] = useState(false);

  const options: {
    id: GameType;
    label: string;
    icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  }[] = [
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

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t("createRoom")}</Text>
      <Text style={styles.sub}>{t("chooseGame")}</Text>

      {options.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => setSelected(item.id)}
          style={[styles.option, selected === item.id && styles.selected]}
        >
          <MaterialCommunityIcons
            name={item.icon}
            size={24}
            color={colors.text}
            style={styles.icon}
          />
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.check}>{selected === item.id ? "✓" : ""}</Text>
        </Pressable>
      ))}

      <Text style={styles.settingLabel}>الجولة تخلص إمتى؟</Text>

      <View style={styles.modeRow}>
        {(["timer", "bus", "both"] as RoundEndMode[]).map((mode) => (
          <Pressable
            key={mode}
            onPress={() => setEndMode(mode)}
            style={[
              styles.modeChip,
              endMode === mode && styles.modeChipSelected,
            ]}
          >
            <Text
              style={[
                styles.modeChipText,
                endMode === mode && styles.modeChipTextSelected,
              ]}
            >
              {ROUND_END_MODE_SHORT_LABELS[mode]}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.settingLabel}>الفئات اللي هتلعبها</Text>

      <View style={styles.categoryGrid}>
        {BUS_CATEGORIES.map((category) => {
          const picked = categoryIds.includes(category.id);

          return (
            <Pressable
              key={category.id}
              onPress={() => toggleCategory(category.id)}
              style={[
                styles.categoryChip,
                picked && styles.modeChipSelected,
              ]}
            >
              <Text
                style={[
                  styles.modeChipText,
                  picked && styles.modeChipTextSelected,
                ]}
              >
                {category.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.footnote}>لازم تختار فئة واحدة على الأقل</Text>

      <Pressable
        style={[styles.primary, loading && styles.disabled]}
        onPress={handleCreateRoom}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color='#fff' />
        ) : (
          <Text style={styles.primaryText}>{t("createRoom")}</Text>
        )}
      </Pressable>

      <Text style={styles.footnote}>{t("roomMvpNote")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: colors.background,
    gap: 14,
  },
  heading: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "900",
    marginTop: 24,
  },
  sub: {
    color: colors.muted,
    marginBottom: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    padding: 17,
    borderRadius: 15,
  },
  selected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  icon: {
    width: 26,
  },
  label: {
    color: colors.text,
    fontWeight: "800",
    flex: 1,
  },
  check: {
    color: colors.primary,
    fontWeight: "900",
  },
  settingLabel: {
    color: colors.text,
    fontWeight: "900",
    marginTop: 4,
  },
  modeRow: {
    flexDirection: "row",
    gap: 8,
  },
  modeChip: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryChip: {
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  modeChipSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  modeChipText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center",
  },
  modeChipTextSelected: {
    color: colors.text,
  },
  primary: {
    backgroundColor: colors.primary,
    padding: 17,
    alignItems: "center",
    borderRadius: 15,
    marginTop: 12,
  },
  disabled: {
    opacity: 0.6,
  },
  primaryText: {
    color: "#fff",
    fontWeight: "900",
  },
  footnote: {
    color: colors.muted,
    fontSize: 12,
    textAlign: "center",
  },
});
