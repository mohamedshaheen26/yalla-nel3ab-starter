import { colors } from "@/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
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
});
