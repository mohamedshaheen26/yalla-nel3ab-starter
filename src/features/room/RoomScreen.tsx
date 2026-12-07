import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { colors } from "@/theme";

import { PlayersSection } from "./components/PlayersSection";
import { RoomActions } from "./components/RoomActions";
import { RoomCard } from "./components/RoomCard";
import { styles } from "./room.styles";
import { useRoom } from "./useRoom";

export function RoomScreen() {
  const {
    user,
    room,
    players,
    loading,
    actionLoading,
    error,
    currentPlayer,
    isHost,
    allReady,
    gameName,
    loadRoom,
    handleToggleReady,
    handleStartGame,
    handleStartNextRound,
    handleLeaveRoom,
    handleKickPlayer,
  } = useRoom();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size='large' color={colors.primary} />
        <Text style={styles.muted}>جاري تحميل الغرفة...</Text>
      </View>
    );
  }

  if (!room) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error || "الغرفة غير موجودة"}</Text>

        <Pressable style={styles.primaryButton} onPress={loadRoom}>
          <Text style={styles.primaryText}>إعادة المحاولة</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>غرفة اللعب</Text>

      <RoomCard room={room} playerCount={players.length} gameName={gameName} />

      <PlayersSection
        players={players}
        currentUserId={user?.id}
        isHost={isHost}
        actionLoading={actionLoading}
        onRefresh={loadRoom}
        onKick={handleKickPlayer}
      />

      <RoomActions
        room={room}
        currentPlayer={currentPlayer}
        isHost={isHost}
        allReady={allReady}
        actionLoading={actionLoading}
        onToggleReady={handleToggleReady}
        onStartGame={handleStartGame}
        onStartNextRound={handleStartNextRound}
        onLeave={handleLeaveRoom}
      />

      {error !== "" && <Text style={styles.error}>{error}</Text>}
    </ScrollView>
  );
}
