import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  welcome: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  eyebrow: { color: colors.primary, fontWeight: "800" },
  heading: { color: colors.text, fontSize: 27, fontWeight: "900" },
  sub: { color: colors.muted, marginTop: 8 },
});
