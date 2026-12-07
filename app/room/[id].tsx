import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { categoriesFor, normalizeCategoryIds } from "@/lib/busCategories";
import { useAuth } from "@/providers/AuthProvider";
import {
  getRoom,
  isRoundEndMode,
  isRoomMember,
  kickRoomPlayer,
  ROUND_END_MODE_LABELS,
  setRoomReady,
  startRoom,
  subscribeToRoom,
  type Room,
  type RoomPlayer,
} from "@/services/rooms";

import { colors } from "@/theme";

import {
  getActiveBusRound,
  leaveRoom,
  startBusRound,
  startNextBusRound,
} from "@/services/busComplete";
import Toast from "react-native-toast-message";

export default function RoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const kickedRef = useRef(false);
  const previousPlayersRef = useRef<RoomPlayer[] | null>(null);
  const previousHostIdRef = useRef<string | null>(null);
  const roomInitializedRef = useRef(false);

  const loadRoom = useCallback(async () => {
    if (!user?.id || kickedRef.current) return;

    try {
      const isMember = await isRoomMember(id, user.id);

      if (!isMember) {
        if (!kickedRef.current) {
          kickedRef.current = true;

          Toast.show({
            type: "error",
            text1: "تم إخراجك من الغرفة",
            text2: "لم تعد عضوًا في هذه الغرفة.",
            visibilityTime: 2500,
            onHide: () => {
              router.replace("/");
            },
          });
        }

        return;
      }

      const result = await getRoom(id);

      if (kickedRef.current) return;

      if (!roomInitializedRef.current) {
        previousPlayersRef.current = result.players;
        previousHostIdRef.current = result.room.host_id;
        roomInitializedRef.current = true;
      } else {
        const previousPlayers = previousPlayersRef.current ?? [];

        const newPlayers = result.players.filter(
          (player) =>
            !previousPlayers.some(
              (previous) => previous.user_id === player.user_id,
            ),
        );

        const leftPlayers = previousPlayers.filter(
          (previous) =>
            !result.players.some(
              (player) => player.user_id === previous.user_id,
            ),
        );

        const hostChanged = previousHostIdRef.current !== result.room.host_id;

        if (hostChanged) {
          const newHost = result.players.find(
            (player) => player.user_id === result.room.host_id,
          );

          Toast.show({
            type: "info",
            text1: "مضيف جديد",
            text2: `${newHost?.display_name ?? "أحد اللاعبين"} أصبح مضيف الغرفة`,
          });
        } else if (newPlayers.length > 0) {
          Toast.show({
            type: "success",
            text1: "لاعب جديد",
            text2: `${newPlayers[0].display_name} انضم إلى الغرفة`,
          });
        } else if (leftPlayers.length > 0) {
          Toast.show({
            type: "info",
            text1: "غادر لاعب الغرفة",
            text2: `${leftPlayers[0].display_name} غادر الغرفة`,
          });
        }

        previousPlayersRef.current = result.players;
        previousHostIdRef.current = result.room.host_id;
      }

      setRoom(result.room);
      setPlayers(result.players);

      if (
        result.room.status === "playing" &&
        result.room.game_type === "bus_complete"
      ) {
        const roundId = await getActiveBusRound(id);

        if (roundId && !kickedRef.current) {
          router.replace({
            pathname: "/game/[id]",
            params: { id: roundId },
          });
        }
      }

      setError("");
    } catch (err) {
      if (!kickedRef.current) {
        setError(
          err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الغرفة",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id, user?.id]);

  useEffect(() => {
    if (!user?.id) return;

    kickedRef.current = false;

    console.log("Setting up room subscription:", id);

    void loadRoom();

    const unsubscribe = subscribeToRoom(id, () => {
      if (!kickedRef.current) {
        console.log("Realtime event received!");
        void loadRoom();
      }
    });

    return () => {
      console.log("Cleaning up room subscription:", id);
      unsubscribe();
    };
  }, [id, user?.id, loadRoom]);

  const currentPlayer = players.find((player) => player.user_id === user?.id);

  const isHost = room?.host_id === user?.id;

  const allReady =
    players.length >= 2 && players.every((player) => player.is_ready);

  const handleToggleReady = async () => {
    if (!room || !currentPlayer || actionLoading) return;

    try {
      setActionLoading(true);

      await setRoomReady(room.id, !currentPlayer.is_ready);

      await loadRoom();
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "خطأ",
        text2: err instanceof Error ? err.message : "تعذر تحديث حالة الاستعداد",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartGame = async () => {
    if (!room || !isHost || !allReady || actionLoading) return;

    try {
      setActionLoading(true);

      const sessionId = await startRoom(room.id);

      if (room.game_type === "bus_complete") {
        const roundId = await startBusRound(sessionId);

        router.replace({
          pathname: "/game/[id]",
          params: { id: roundId },
        });
      } else {
        Toast.show({
          type: "success",
          text1: "بدأت اللعبة!",
          text2: `تم إنشاء جلسة اللعبة بنجاح. Session ID: ${sessionId}`,
        });
      }

      await loadRoom();
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "خطأ",
        text2: err instanceof Error ? err.message : "تعذر بدء اللعبة",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartNextRound = async () => {
    if (!room || !isHost || !allReady || actionLoading) return;

    try {
      setActionLoading(true);

      const roundId = await startNextBusRound(room.id);

      router.replace({
        pathname: "/game/[id]",
        params: { id: roundId },
      });
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "خطأ",
        text2: err instanceof Error ? err.message : "تعذر بدء الجولة التالية",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeaveRoom = async () => {
    if (!room?.id) return;

    try {
      setActionLoading(true);
      setError("");

      await leaveRoom(room.id);

      router.replace("/");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "حدث خطأ أثناء مغادرة الغرفة",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleKickPlayer = async (targetUserId: string) => {
    if (!room?.id || !isHost || targetUserId === user?.id) return;

    try {
      setActionLoading(true);
      setError("");

      await kickRoomPlayer(room.id, targetUserId);

      await loadRoom();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء طرد اللاعب");
    } finally {
      setActionLoading(false);
    }
  };

  const gameName =
    room?.game_type === "bus_complete"
      ? "أتوبيس كومبليت"
      : room?.game_type === "spy"
        ? "مين الجاسوس؟"
        : (room?.game_type ?? "");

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

      <View style={styles.roomCard}>
        <Text style={styles.muted}>كود الغرفة</Text>
        <Text style={styles.roomCode}>{room.code}</Text>

        <Text style={styles.gameName}>{gameName}</Text>

        <Text style={styles.muted}>
          {players.length} / {room.max_players} لاعبين
        </Text>

        {room.game_type === "bus_complete" && (
          <>
            <View style={styles.settingRow}>
              <Text style={styles.muted}>نهاية الجولة</Text>

              <Text style={styles.settingValue}>
                {ROUND_END_MODE_LABELS[
                  isRoundEndMode(room.round_end_mode)
                    ? room.round_end_mode
                    : "both"
                ]}
              </Text>
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.muted}>الفئات</Text>

              <Text style={styles.settingValue}>
                {categoriesFor(normalizeCategoryIds(room.round_categories))
                  .map((category) => category.label)
                  .join(" · ")}
              </Text>
            </View>
          </>
        )}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>اللاعبون</Text>

        <Pressable onPress={loadRoom}>
          <Text style={styles.refreshText}>تحديث</Text>
        </Pressable>
      </View>

      {players.map((player) => (
        <View key={player.id} style={styles.playerCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {player.display_name?.charAt(0) || "?"}
            </Text>
          </View>

          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>
              {player.display_name}
              {player.user_id === user?.id ? " (أنت)" : ""}
            </Text>

            {player.is_host && (
              <Text style={styles.hostLabel}>مضيف الغرفة</Text>
            )}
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

          {isHost && player.user_id !== user?.id && (
            <Pressable
              onPress={() => handleKickPlayer(player.user_id)}
              disabled={actionLoading}
              style={{
                backgroundColor: "#dc3545",
                paddingHorizontal: 10,
                paddingVertical: 8,
                borderRadius: 8,
                marginLeft: 8,
                opacity: actionLoading ? 0.5 : 1,
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>طرد</Text>
            </Pressable>
          )}
        </View>
      ))}

      {players.length < 2 && (
        <Text style={styles.waitingText}>في انتظار انضمام لاعب آخر...</Text>
      )}

      {currentPlayer && (
        <Pressable
          style={[
            styles.secondaryButton,
            currentPlayer.is_ready && styles.unreadyButton,
            actionLoading && styles.disabled,
          ]}
          onPress={handleToggleReady}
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
            onPress={handleStartNextRound}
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
          onPress={handleStartGame}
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
        onPress={handleLeaveRoom}
        disabled={actionLoading}
        style={{
          backgroundColor: "#dc3545",
          padding: 14,
          borderRadius: 10,
          alignItems: "center",
          marginTop: 12,
          opacity: actionLoading ? 0.6 : 1,
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>
          {actionLoading ? "جاري المغادرة..." : "مغادرة الغرفة"}
        </Text>
      </Pressable>

      {isHost && room.status === "waiting" && !allReady && (
        <Text style={styles.muted}>
          لازم يكون فيه لاعبان على الأقل وكل اللاعبين جاهزين لبدء اللعبة.
        </Text>
      )}

      {error !== "" && <Text style={styles.error}>{error}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  playingCard: {
    backgroundColor: colors.surface,
    padding: 18,
    borderRadius: 14,
  },
  playingText: {
    color: colors.primary,
    textAlign: "center",
    fontWeight: "900",
  },
});
