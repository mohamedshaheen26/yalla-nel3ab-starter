import { colors } from "@/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
    backgroundColor: colors.background,
    gap: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    padding: 20,
    gap: 14,
  },
  heading: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "900",
    marginTop: 20,
  },
  roomCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 22,
    alignItems: "center",
    gap: 8,
  },
  roomCode: {
    color: colors.primary,
    fontSize: 36,
    fontWeight: "900",
    letterSpacing: 7,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    gap: 10,
  },
  settingValue: {
    color: colors.primary,
    fontWeight: "900",
  },
  gameName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  muted: {
    color: colors.muted,
    textAlign: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  refreshText: {
    color: colors.primary,
    fontWeight: "800",
  },
  playerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
  },
  playerInfo: {
    flex: 1,
    gap: 4,
  },
  playerName: {
    color: colors.text,
    fontWeight: "800",
  },
  hostLabel: {
    color: colors.muted,
    fontSize: 12,
  },
  readyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },
  ready: {
    backgroundColor: "#dcfce7",
  },
  notReady: {
    backgroundColor: "#fee2e2",
  },
  readyText: {
    color: "#222",
    fontSize: 12,
    fontWeight: "800",
  },
  waitingText: {
    color: colors.muted,
    textAlign: "center",
    padding: 10,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    padding: 17,
    borderRadius: 15,
    alignItems: "center",
  },
  secondaryButton: {
    backgroundColor: "#16a34a",
    padding: 17,
    borderRadius: 15,
    alignItems: "center",
  },
  unreadyButton: {
    backgroundColor: "#64748b",
  },
  primaryText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
  },
  disabled: {
    opacity: 0.45,
  },
  error: {
    color: "#dc2626",
    textAlign: "center",
  },
  kickButton: {
    backgroundColor: "#dc3545",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  kickText: {
    color: "#fff",
    fontWeight: "bold",
  },
  leaveButton: {
    backgroundColor: "#dc3545",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },
  leaveText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
