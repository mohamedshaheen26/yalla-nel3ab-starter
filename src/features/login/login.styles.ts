import { colors } from "@/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: colors.background,
    gap: 14,
  },
  back: { color: colors.primary, fontWeight: "700", marginBottom: 16 },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "900",
    marginBottom: 12,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    color: colors.text,
  },
  primary: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    padding: 17,
    alignItems: "center",
    marginTop: 8,
  },
  primaryText: { color: "#fff", fontWeight: "800" },
  secondary: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 17,
    alignItems: "center",
  },
  secondaryText: { color: colors.text, fontWeight: "700" },
});
