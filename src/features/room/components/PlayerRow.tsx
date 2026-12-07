import { Pressable, Text, View } from "react-native";

import type { RoomPlayer } from "@/types/room";

import { styles } from "../room.styles";

export function PlayerRow({
  player,
  isCurrentUser,
  canKick,
  actionLoading,
  onKick,
}: {
  player: RoomPlayer;
  isCurrentUser: boolean;
  canKick: boolean;
  actionLoading: boolean;
  onKick: () => void;
}) {
  return (
    <View style={styles.playerCard}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {player.display_name?.charAt(0) || "?"}
        </Text>
      </View>

      <View style={styles.playerInfo}>
        <Text style={styles.playerName}>
          {player.display_name}
          {isCurrentUser ? " (أنت)" : ""}
        </Text>

        {player.is_host && <Text style={styles.hostLabel}>مضيف الغرفة</Text>}
      </View>

      <View
        style={[
          styles.readyBadge,
          player.is_ready ? styles.ready : styles.notReady,
        ]}
      >
        <Text style={styles.readyText}>
          {player.is_ready ? "جاهز ✓" : "غير جاهز"}
        </Text>
      </View>

      {canKick && (
        <Pressable
          onPress={onKick}
          disabled={actionLoading}
          style={[styles.kickButton, actionLoading && { opacity: 0.5 }]}
        >
          <Text style={styles.kickText}>طرد</Text>
        </Pressable>
      )}
    </View>
  );
}
