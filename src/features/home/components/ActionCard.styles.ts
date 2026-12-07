import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  create: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 18,
    padding: 16,
  },
  join: {
    flex: 1,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
  },
  title: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 17,
    marginTop: 10,
  },
  sub: { color: "#E7F7EF", fontSize: 11, marginTop: 5 },
});
