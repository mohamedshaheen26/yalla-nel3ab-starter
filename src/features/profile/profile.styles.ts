import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: colors.background,
    gap: 14,
  },
  avatar: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 50,
  },
  title: { color: colors.text, fontSize: 21, fontWeight: "900" },
  sub: { color: colors.muted },
  button: {
    width: "100%",
    padding: 16,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    marginTop: 18,
  },
  buttonText: { color: colors.text, fontWeight: "700" },
  logout: {
    width: "100%",
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FCE8E8",
    alignItems: "center",
  },
  logoutText: { color: "#B42318", fontWeight: "800" },
});
