import { colors } from "@/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 18,
    paddingBottom: 40,
    gap: 14,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    gap: 12,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 18,
  },
  heading: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
  },
  letterCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    padding: 18,
    gap: 6,
  },
  letter: {
    color: colors.primary,
    fontSize: 64,
    fontWeight: "900",
  },
  muted: {
    color: colors.muted,
    textAlign: "center",
  },
  timerCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  timerLabel: {
    color: colors.muted,
    fontWeight: "700",
  },
  timer: {
    color: colors.primary,
    fontSize: 36,
    fontWeight: "900",
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 8,
  },
  inputCard: {
    backgroundColor: colors.surface,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  inputLabel: {
    color: colors.text,
    fontWeight: "800",
  },
  input: {
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  finishButton: {
    backgroundColor: "#dc2626",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
  },
  timerHint: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },
  finishButtonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
  },
  saveBadge: {
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  saveBadgeError: {
    borderColor: "#7F1D1D",
  },
  saveBadgeText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  saveBadgeSavedText: {
    color: colors.primary,
  },
  saveBadgeErrorText: {
    color: "#f87171",
  },
  disabled: {
    opacity: 0.5,
  },
  finishedCard: {
    backgroundColor: colors.surface,
    padding: 18,
    borderRadius: 14,
  },
  finishedText: {
    color: colors.primary,
    fontWeight: "900",
    textAlign: "center",
  },
});
