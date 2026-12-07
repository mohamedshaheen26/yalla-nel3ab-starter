import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  game: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  info: { flex: 1 },
  title: { color: colors.text, fontWeight: "800", fontSize: 16 },
  desc: { color: colors.muted, fontSize: 12, marginTop: 4 },
  coming: { color: colors.primary, fontSize: 11, fontWeight: "800" },
});
