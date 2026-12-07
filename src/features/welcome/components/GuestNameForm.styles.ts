import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  form: { gap: 14 },
  nameTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
  },
  nameHint: {
    color: colors.muted,
    fontSize: 13,
    textAlign: "center",
    marginTop: -6,
  },
  nameInput: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 17,
    color: colors.text,
    fontSize: 17,
    textAlign: "center",
  },
  nameInputError: {
    borderColor: "#f87171",
  },
  error: {
    color: "#f87171",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 13,
  },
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
});
