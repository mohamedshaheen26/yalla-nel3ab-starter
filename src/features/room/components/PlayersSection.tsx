import { Pressable, Text, View } from "react-native";

import type { RoomPlayer } from "@/types/room";

import { styles } from "../room.styles";
import { PlayerRow } from "./PlayerRow";

export function PlayersSection({
  players,
  currentUserId,
  isHost,
  actionLoading,
  onRefresh,
  onKick,
}: {
  players: RoomPlayer[];
  currentUserId?: string;
  isHost: boolean;
  actionLoading: boolean;
  onRefresh: () => void;
  onKick: (userId: string) => void;
}) {
  return (
    <>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>اللاعبون</Text>

        <Pressable onPress={onRefresh}>
          <Text style={styles.refreshText}>تحديث</Text>
        </Pressable>
      </View>

      {players.map((player) => (
        <PlayerRow
          key={player.id}
          player={player}
          isCurrentUser={player.user_id === currentUserId}
          canKick={isHost && player.user_id !== currentUserId}
          actionLoading={actionLoading}
          onKick={() => onKick(player.user_id)}
        />
      ))}

      {players.length < 2 && (
        <Text style={styles.waitingText}>في انتظار انضمام لاعب آخر...</Text>
      )}
    </>
  );
}
