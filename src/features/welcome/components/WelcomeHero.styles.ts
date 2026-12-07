import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  hero: { alignItems: "center", marginBottom: 64 },
  logo: { marginBottom: 12 },
  title: { color: colors.text, fontSize: 36, fontWeight: "900" },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    marginTop: 10,
    textAlign: "center",
  },
});
