import { StyleSheet } from "react-native";

import { colors } from "@/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 18,
    paddingBottom: 45,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    padding: 20,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 22,
  },
  heading: {
    fontSize: 29,
    fontWeight: "900",
    color: colors.text,
    marginTop: 8,
  },
  subtitle: {
    color: colors.muted,
    marginTop: 7,
    fontSize: 15,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  summaryLabel: {
    color: colors.muted,
    fontWeight: "700",
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.primary,
  },
  podium: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 10,
    marginBottom: 20,
    paddingTop: 12,
  },
  podiumItem: {
    flex: 1,
    alignItems: "center",
  },
  podiumMedal: {
    marginBottom: 7,
  },
  podiumName: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 5,
    maxWidth: "100%",
  },
  podiumScore: {
    fontSize: 17,
    fontWeight: "900",
    color: colors.text,
    marginBottom: 7,
  },
  podiumBase: {
    width: "100%",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  podiumRank: {
    fontSize: 30,
    fontWeight: "900",
    // Dark numerals stay readable on the gold, silver and bronze bases.
    color: colors.background,
  },
  winnerMessage: {
    backgroundColor: "#0E2A1E",
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 16,
    padding: 17,
    alignItems: "center",
    marginBottom: 28,
  },
  winnerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  winnerMessageText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
  },
  winnerScore: {
    color: "#7FE0AE",
    marginTop: 6,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: colors.text,
  },
  playerCount: {
    color: colors.muted,
    fontSize: 13,
  },
  playerCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  playerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 15,
  },
  rank: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#1B2740",
    justifyContent: "center",
    alignItems: "center",
  },
  firstRank: {
    backgroundColor: "#3A2E12",
  },
  rankText: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.text,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.text,
  },
  playerRankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  playerRank: {
    fontSize: 12,
    color: colors.muted,
  },
  scoreBox: {
    backgroundColor: "#12301F",
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 7,
    alignItems: "center",
  },
  playerScore: {
    color: "#4ADE93",
    fontSize: 20,
    fontWeight: "900",
  },
  scoreLabel: {
    color: "#7FBFA0",
    fontSize: 10,
  },
  answers: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 6,
  },
  answerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#1E2A3D",
  },
  answerInfo: {
    flex: 1,
    gap: 4,
  },
  categoryName: {
    fontSize: 12,
    color: colors.muted,
  },
  answerText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  pointsBadge: {
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  positivePoints: {
    backgroundColor: "#12301F",
  },
  zeroPoints: {
    backgroundColor: "#1B2740",
  },
  categoryPoints: {
    fontSize: 12,
    fontWeight: "900",
    color: "#4ADE93",
  },
  zeroPointsText: {
    color: colors.muted,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 30,
    alignItems: "center",
  },
  empty: {
    textAlign: "center",
    marginTop: 12,
    color: colors.muted,
  },
  muted: {
    color: colors.muted,
  },
  error: {
    color: "#F87171",
    textAlign: "center",
  },

  // أزرار النتائج
  actionsContainer: {
    gap: 12,
    marginTop: 12,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 15,
    padding: 17,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 15,
    padding: 17,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  actionButtonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },
  disabled: {
    opacity: 0.5,
  },
});
