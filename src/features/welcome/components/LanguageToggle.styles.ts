import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  lang: {
    position: "absolute",
    top: 58,
    right: 24,
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  langText: { color: colors.text, fontWeight: "700" },
});
