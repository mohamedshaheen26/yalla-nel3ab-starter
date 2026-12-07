import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 22,
    backgroundColor: colors.background,
    flexGrow: 1,
  },
  actions: { flexDirection: "row", gap: 12 },
  section: { color: colors.text, fontSize: 20, fontWeight: "900" },
});
