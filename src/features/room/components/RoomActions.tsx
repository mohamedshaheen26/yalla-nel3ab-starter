import { ActivityIndicator, Pressable, Text } from "react-native";

import type { Room, RoomPlayer } from "@/types/room";

import { styles } from "../room.styles";

export function RoomActions({
  room,
  currentPlayer,
  isHost,
  allReady,
  actionLoading,
  onToggleReady,
  onStartGame,
  onStartNextRound,
  onLeave,
}: {
  room: Room;
  currentPlayer?: RoomPlayer;
  isHost: boolean;
  allReady: boolean;
  actionLoading: boolean;
  onToggleReady: () => void;
  onStartGame: () => void;
  onStartNextRound: () => void;
  onLeave: () => void;
}) {
  return (
    <>
      {currentPlayer && (
        <Pressable
          style={[
            styles.secondaryButton,
            currentPlayer.is_ready && styles.unreadyButton,
            actionLoading && styles.disabled,
          ]}
          onPress={onToggleReady}
          disabled={actionLoading}
        >
          <Text style={styles.primaryText}>
            {actionLoading
              ? "جاري التنفيذ..."
              : currentPlayer.is_ready
                ? "إلغاء الاستعداد"
                : "أنا جاهز"}
          </Text>
        </Pressable>
      )}

      {isHost &&
        room.status === "playing" &&
        room.game_type === "bus_complete" && (
          <Pressable
            style={[
              styles.primaryButton,
              (!allReady || actionLoading) && styles.disabled,
            ]}
            onPress={onStartNextRound}
            disabled={!allReady || actionLoading}
          >
            {actionLoading ? (
              <ActivityIndicator color='#fff' />
            ) : (
              <Text style={styles.primaryText}>ابدأ الجولة التالية</Text>
            )}
          </Pressable>
        )}

      {isHost && room.status === "waiting" && (
        <Pressable
          style={[
            styles.primaryButton,
            (!allReady || actionLoading) && styles.disabled,
          ]}
          onPress={onStartGame}
          disabled={!allReady || actionLoading}
        >
          {actionLoading ? (
            <ActivityIndicator color='#fff' />
          ) : (
            <Text style={styles.primaryText}>ابدأ اللعبة</Text>
          )}
        </Pressable>
      )}

      <Pressable
        onPress={onLeave}
        disabled={actionLoading}
        style={[styles.leaveButton, actionLoading && { opacity: 0.6 }]}
      >
        <Text style={styles.leaveText}>
          {actionLoading ? "جاري المغادرة..." : "مغادرة الغرفة"}
        </Text>
      </Pressable>

      {isHost && room.status === "waiting" && !allReady && (
        <Text style={styles.muted}>
          لازم يكون فيه لاعبان على الأقل وكل اللاعبين جاهزين لبدء اللعبة.
        </Text>
      )}
    </>
  );
}
