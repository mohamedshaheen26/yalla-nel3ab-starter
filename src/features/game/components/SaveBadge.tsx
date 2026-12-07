import { Text, View } from "react-native";

import type { SaveStatus } from "@/types/bus";

import { styles } from "../game.styles";

// Small autosave indicator: shows that answers are being saved, that they are
// saved, or that the last save failed.
export function SaveBadge({ status }: { status: SaveStatus }) {
  if (status === "idle") return null;

  return (
    <View
      style={[styles.saveBadge, status === "error" && styles.saveBadgeError]}
    >
      <Text
        style={[
          styles.saveBadgeText,
          status === "saved" && styles.saveBadgeSavedText,
          status === "error" && styles.saveBadgeErrorText,
        ]}
      >
        {status === "saving"
          ? "بيتحفظ…"
          : status === "saved"
            ? "تم الحفظ ✓"
            : "تعذر الحفظ ✕"}
      </Text>
    </View>
  );
}
