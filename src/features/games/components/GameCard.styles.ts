import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderColor: colors.border,
    borderWidth: 1,
  },
  info: { flex: 1 },
  title: { color: colors.text, fontWeight: "800", fontSize: 16 },
  desc: { color: colors.muted, marginTop: 4, fontSize: 12 },
  badge: { color: colors.primary, fontSize: 11, fontWeight: "800" },
});
