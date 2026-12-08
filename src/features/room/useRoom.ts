import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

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

function errorText(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;

    if (typeof message === "string" && message) return message;
  }

  return "";
}

// Room state, the realtime subscription behind it, and the host actions. Every
// failure lands in `error` for the screen to show in place, so nothing here
// depends on a toast that can outlive the screen.
export function useRoom() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [kicked, setKicked] = useState(false);
  const kickedRef = useRef(false);
  // A round is opened once. The room's realtime feed fires several events while
  // a round starts, and each one reloads the room; without this, the screen
  // replaced itself with the same game screen over and over, and the app closed.
  const openedRoundRef = useRef<string | null>(null);

  const openRound = useCallback((roundId: string) => {
    if (openedRoundRef.current === roundId) return;

    openedRoundRef.current = roundId;

    router.replace({
      pathname: "/game/[id]",
      params: { id: roundId },
    });
  }, []);

  const loadRoom = useCallback(async () => {
    if (!user?.id || kickedRef.current) return;

    try {
      const isMember = await isRoomMember(id, user.id);

      if (!isMember) {
        if (!kickedRef.current) {
          kickedRef.current = true;
          setKicked(true);
          setError("تم إخراجك من الغرفة");
        }

        return;
      }

      const result = await getRoom(id);

      if (kickedRef.current) return;

      setRoom(result.room);
      setPlayers(result.players);

      if (
        result.room.status === "playing" &&
        result.room.game_type === "bus_complete"
      ) {
        const roundId = await getActiveBusRound(id);

        if (roundId && !kickedRef.current) {
          openRound(roundId);
        }
      }

      setError("");
    } catch (err) {
      if (!kickedRef.current) {
        setError(errorText(err) || "حدث خطأ أثناء تحميل الغرفة");
      }
    } finally {
      setLoading(false);
    }
  }, [id, user?.id, openRound]);

  useEffect(() => {
    if (!user?.id) return;

    kickedRef.current = false;
    openedRoundRef.current = null;

    void loadRoom();

    const unsubscribe = subscribeToRoom(id, () => {
      if (!kickedRef.current) void loadRoom();
    });

    return () => {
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
      setError("");

      await setRoomReady(room.id, !currentPlayer.is_ready);

      await loadRoom();
    } catch (err) {
      setError(errorText(err) || "تعذر تحديث حالة الاستعداد");
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartGame = async () => {
    if (!room || !isHost || !allReady || actionLoading) return;

    try {
      setActionLoading(true);
      setError("");

      const sessionId = await startRoom(room.id);

      if (room.game_type === "bus_complete") {
        const roundId = await startBusRound(sessionId);

        openRound(roundId);
      }

      await loadRoom();
    } catch (err) {
      setError(errorText(err) || "تعذر بدء اللعبة");
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartNextRound = async () => {
    if (!room || !isHost || !allReady || actionLoading) return;

    try {
      setActionLoading(true);
      setError("");

      const roundId = await startNextBusRound(room.id);

      openRound(roundId);
    } catch (err) {
      setError(errorText(err) || "تعذر بدء الجولة التالية");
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
      setError(errorText(err) || "حدث خطأ أثناء مغادرة الغرفة");
    } finally {
      setActionLoading(false);
    }
  };

  // The same leave without the navigation: the leave guard decides where the
  // player lands once he has really been taken out of the room.
  const leaveRoomSilently = useCallback(async () => {
    if (!room?.id) return;

    try {
      setError("");
      await leaveRoom(room.id);
    } catch (err) {
      setError(errorText(err) || "حدث خطأ أثناء مغادرة الغرفة");
      throw err;
    }
  }, [room?.id]);

  const handleKickPlayer = async (targetUserId: string) => {
    if (!room?.id || !isHost || targetUserId === user?.id) return;

    try {
      setActionLoading(true);
      setError("");

      await kickRoomPlayer(room.id, targetUserId);

      await loadRoom();
    } catch (err) {
      setError(errorText(err) || "حدث خطأ أثناء طرد اللاعب");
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
    kicked,
    currentPlayer,
    isHost,
    allReady,
    gameName: gameNameFor(room?.game_type),
    loadRoom,
    handleToggleReady,
    handleStartGame,
    handleStartNextRound,
    handleLeaveRoom,
    leaveRoomSilently,
    handleKickPlayer,
  };
}
