import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import Toast from "react-native-toast-message";

import { gameNameFor } from "@/lib/gameName";
import { useAuth } from "@/providers/AuthProvider";
import {
  getActiveBusRound,
  leaveRoom,
  startBusRound,
  startNextBusRound,
} from "@/services/busComplete";
import {
  getRoom,
  isRoomMember,
  kickRoomPlayer,
  setRoomReady,
  startRoom,
  subscribeToRoom,
} from "@/services/rooms";
import type { Room, RoomPlayer } from "@/types/room";

import { useRoomEvents } from "./useRoomEvents";

export function useRoom() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { syncPlayers } = useRoomEvents();

  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const kickedRef = useRef(false);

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

      syncPlayers(result.room, result.players);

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
  }, [id, user?.id, syncPlayers]);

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

  return {
    user,
    room,
    players,
    loading,
    actionLoading,
    error,
    currentPlayer,
    isHost,
    allReady,
    gameName: gameNameFor(room?.game_type),
    loadRoom,
    handleToggleReady,
    handleStartGame,
    handleStartNextRound,
    handleLeaveRoom,
    handleKickPlayer,
  };
}
