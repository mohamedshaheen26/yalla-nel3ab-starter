import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
  },
  primaryText: { color: "#fff", fontWeight: "800", fontSize: 17 },
  secondaryButton: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 17,
    alignItems: "center",
  },
  secondaryText: { color: colors.text, fontWeight: "700", fontSize: 16 },
  note: {
    color: colors.muted,
    textAlign: "center",
    fontSize: 12,
    marginTop: 8,
  },
});
