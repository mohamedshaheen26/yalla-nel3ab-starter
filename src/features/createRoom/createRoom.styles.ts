import { colors } from "@/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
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
  settingLabel: {
    color: colors.text,
    fontWeight: "900",
    marginTop: 4,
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
