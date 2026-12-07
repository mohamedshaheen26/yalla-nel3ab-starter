import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F7F5",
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
  },
  header: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 22,
  },
  heading: {
    fontSize: 29,
    fontWeight: "900",
    color: "#173D2D",
    marginTop: 8,
  },
  subtitle: {
    color: "#789084",
    marginTop: 7,
    fontSize: 15,
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  summaryLabel: {
    color: "#718578",
    fontWeight: "700",
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: "900",
    color: "#168653",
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
    color: "#294536",
    marginBottom: 5,
    maxWidth: "100%",
  },
  podiumScore: {
    fontSize: 17,
    fontWeight: "900",
    color: "#173D2D",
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
    color: "#FFFFFF",
  },
  winnerMessage: {
    backgroundColor: "#E0F5E9",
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
    color: "#12683F",
    fontSize: 17,
    fontWeight: "900",
  },
  winnerScore: {
    color: "#438466",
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
    color: "#173D2D",
  },
  playerCount: {
    color: "#82958A",
    fontSize: 13,
  },
  playerCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 15,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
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
    backgroundColor: "#EDF1F4",
    justifyContent: "center",
    alignItems: "center",
  },
  firstRank: {
    backgroundColor: "#FFF0C9",
  },
  rankText: {
    fontSize: 18,
    fontWeight: "900",
    color: "#344B3E",
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: "900",
    color: "#203B2C",
  },
  playerRankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  playerRank: {
    fontSize: 12,
    color: "#82958A",
  },
  scoreBox: {
    backgroundColor: "#E7F6ED",
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 7,
    alignItems: "center",
  },
  playerScore: {
    color: "#13834F",
    fontSize: 20,
    fontWeight: "900",
  },
  scoreLabel: {
    color: "#5D9878",
    fontSize: 10,
  },
  answers: {
    borderTopWidth: 1,
    borderTopColor: "#EDF1EE",
    paddingTop: 6,
  },
  answerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F2F1",
  },
  answerInfo: {
    flex: 1,
    gap: 4,
  },
  categoryName: {
    fontSize: 12,
    color: "#82958A",
  },
  answerText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#253B2E",
  },
  pointsBadge: {
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  positivePoints: {
    backgroundColor: "#E4F6EB",
  },
  zeroPoints: {
    backgroundColor: "#F0F2F3",
  },
  categoryPoints: {
    fontSize: 12,
    fontWeight: "900",
    color: "#168653",
  },
  zeroPointsText: {
    color: "#89948D",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 30,
    alignItems: "center",
  },
  empty: {
    textAlign: "center",
    marginTop: 12,
    color: "#82958A",
  },
  muted: {
    color: "#82958A",
  },
  error: {
    color: "#DC2626",
    textAlign: "center",
  },

  // أزرار النتائج
  actionsContainer: {
    gap: 12,
    marginTop: 12,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: "#168653",
    borderRadius: 15,
    padding: 17,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  secondaryButton: {
    backgroundColor: "#294536",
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
